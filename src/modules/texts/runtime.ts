import {reactive, shallowRef} from 'vue';
import Breviarium, {BUNDLED_DATASET_INFO, DATASET_SCHEMA_VERSION, loadBundledFile, type Dataset} from 'breviarium';
import {createIndexedDbBlobStore, type BlobStore} from './blobStore.ts';
import {FAILED_RETRY_MS, RESUME_MIN_INTERVAL_MS, STARTUP_CHECK_DELAY_MS, TEXTS_BASE_URL} from './config.ts';
import {loadInstalledDataset, type Bundled} from './installed.ts';
import {preferencesStateStore} from './stateStore.ts';
import {checkForUpdate, type UpdateResult} from './updater.ts';

const bundled: Bundled = {info: BUNDLED_DATASET_INFO, loadFile: loadBundledFile};

/** Downloaded dataset in use, or undefined while the bundled one is. Datasets are immutable: swap, never mutate. */
export const activeDataset = shallowRef<Dataset | undefined>();

export const textsStatus = reactive({
    /** False when no server is configured (VITE_TEXTS_BASE_URL): the app only uses the bundled texts. */
    enabled: !!TEXTS_BASE_URL,
    /** Version of the texts in use: the `breviarium` package version they were published with. */
    version: BUNDLED_DATASET_INFO.version,
    source: 'bundled' as 'bundled' | 'downloaded',
    checking: false,
    lastCheckAt: undefined as number | undefined,
});

let store: BlobStore | undefined;
let inFlight: Promise<UpdateResult> | undefined;
let lastFailureAt = 0;
const listeners = new Set<() => void>();

/** Called after a new dataset was activated, e.g. to refresh data that was already rendered. */
export function onTextsUpdated(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/** Today's prayers must come out of the new texts, or they are not activated. */
async function smokeTest(dataset: Dataset): Promise<void> {
    const breviarium = new Breviarium(new Date(), {dataset});
    const [laudes] = await Promise.all([breviarium.getLaudes(), breviarium.getVesperae(), breviarium.getOfficium()]);
    if (!laudes?.length) throw new Error('smoke test: no Laudes for today');
}

/**
 * Loads the downloaded texts, if any. Call once before the app is mounted. Never rejects: on any
 * problem the bundled texts are used.
 */
export async function initTexts(): Promise<void> {
    if (!TEXTS_BASE_URL) return;
    try {
        store = createIndexedDbBlobStore();
        const state = await preferencesStateStore.read();
        textsStatus.lastCheckAt = state.lastCheckAt;
        const installed = await loadInstalledDataset({state: preferencesStateStore, store, bundled, schema: DATASET_SCHEMA_VERSION});
        if (installed) {
            activeDataset.value = installed.dataset;
            textsStatus.version = installed.manifest.version;
            textsStatus.source = 'downloaded';
        }
        // Best effort: ask the browser not to evict the downloaded texts.
        void navigator.storage?.persist?.().catch(() => undefined);
    } catch (error) {
        console.warn('Could not load downloaded texts, using the bundled ones:', error);
    }
}

/** Checks the server now (settings button) and installs whatever is newer. Never rejects. */
export function checkTextsNow(): Promise<UpdateResult> {
    if (!TEXTS_BASE_URL) return Promise.resolve({status: 'failed', error: 'updates are not configured'});
    if (inFlight) return inFlight;

    textsStatus.checking = true;
    inFlight = (async () => {
        store ??= createIndexedDbBlobStore();
        const result = await checkForUpdate({
            baseUrl: TEXTS_BASE_URL!,
            fetch: (input, init) => fetch(input, init),
            store,
            state: preferencesStateStore,
            bundled,
            smokeTest,
        });
        if (result.status === 'failed') {
            lastFailureAt = Date.now();
            console.warn('Texts update failed:', result.error);
        } else {
            textsStatus.lastCheckAt = Date.now();
        }
        if (result.status === 'updated') {
            activeDataset.value = result.dataset;
            textsStatus.version = result.manifest.version;
            textsStatus.source = 'downloaded';
            listeners.forEach(listener => listener());
        }
        return result;
    })().finally(() => {
        inFlight = undefined;
        textsStatus.checking = false;
    });
    return inFlight;
}

/**
 * Background check, only when online and not in the 15 min back-off after a failure. Skipped if the
 * last successful check was less than `minIntervalMs` ago (0 = always check).
 */
export function checkTextsIfDue(delayMs = 0, minIntervalMs = RESUME_MIN_INTERVAL_MS): void {
    if (!TEXTS_BASE_URL || inFlight) return;
    const now = Date.now();
    if (textsStatus.lastCheckAt && now - textsStatus.lastCheckAt < minIntervalMs) return;
    if (now - lastFailureAt < FAILED_RETRY_MS) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    setTimeout(() => void checkTextsNow(), delayMs);
}

/** Every time the app is opened (cold start), shortly after the first render. */
export const checkTextsAtStartup = () => checkTextsIfDue(STARTUP_CHECK_DELAY_MS, 0);
