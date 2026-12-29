import {create} from 'zustand';
import Breviarium, {BUNDLED_DATASET_INFO, DATASET_SCHEMA_VERSION, loadBundledFile, type Dataset} from 'breviarium';
import {createBlobStore} from './blobStore';
import type {BlobStore} from './types';
import {FAILED_RETRY_MS, RESUME_MIN_INTERVAL_MS, STARTUP_CHECK_DELAY_MS, TEXTS_BASE_URL} from './config';
import {loadInstalledDataset, type Bundled} from './installed';
import {preferencesStateStore} from './stateStore';
import {checkForUpdate, type UpdateResult} from './updater';

const bundled: Bundled = {info: BUNDLED_DATASET_INFO, loadFile: loadBundledFile};

interface TextsStatus {
    /** False when no server is configured (EXPO_PUBLIC_TEXTS_BASE_URL): only the bundled texts are used. */
    enabled: boolean;
    /** Version of the texts in use: the `breviarium` package version they were published with. */
    version: string;
    source: 'bundled' | 'downloaded';
    checking: boolean;
    lastCheckAt?: number;
    /** Downloaded dataset in use, or undefined while the bundled one is. Datasets are immutable: swap, never mutate. */
    dataset?: Dataset;
}

export const useTextsStore = create<TextsStatus>(() => ({
    enabled: !!TEXTS_BASE_URL,
    version: BUNDLED_DATASET_INFO.version,
    source: 'bundled',
    checking: false,
}));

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

/** Loads the downloaded texts, if any. Call once at startup. Never rejects: on any problem the bundled texts are used. */
export async function initTexts(): Promise<void> {
    if (!TEXTS_BASE_URL) return;
    try {
        store = createBlobStore();
        const state = await preferencesStateStore.read();
        useTextsStore.setState({lastCheckAt: state.lastCheckAt});
        const installed = await loadInstalledDataset({state: preferencesStateStore, store, bundled, schema: DATASET_SCHEMA_VERSION});
        if (installed) {
            useTextsStore.setState({dataset: installed.dataset, version: installed.manifest.version, source: 'downloaded'});
        }
    } catch (error) {
        console.warn('Could not load downloaded texts, using the bundled ones:', error);
    }
}

/** Checks the server now (settings button) and installs whatever is newer. Never rejects. */
export function checkTextsNow(): Promise<UpdateResult> {
    if (!TEXTS_BASE_URL) return Promise.resolve({status: 'failed', error: 'updates are not configured'});
    if (inFlight) return inFlight;

    useTextsStore.setState({checking: true});
    inFlight = (async () => {
        store ??= createBlobStore();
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
            useTextsStore.setState({lastCheckAt: Date.now()});
        }
        if (result.status === 'updated') {
            useTextsStore.setState({dataset: result.dataset, version: result.manifest.version, source: 'downloaded'});
            listeners.forEach(listener => listener());
        }
        return result;
    })().finally(() => {
        inFlight = undefined;
        useTextsStore.setState({checking: false});
    });
    return inFlight;
}

/**
 * Background check, not within the 15 min back-off after a failure, and skipped if the last
 * successful check was less than `minIntervalMs` ago (0 = always check).
 */
export function checkTextsIfDue(delayMs = 0, minIntervalMs = RESUME_MIN_INTERVAL_MS): void {
    if (!TEXTS_BASE_URL || inFlight) return;
    const now = Date.now();
    const {lastCheckAt} = useTextsStore.getState();
    if (lastCheckAt && now - lastCheckAt < minIntervalMs) return;
    if (now - lastFailureAt < FAILED_RETRY_MS) return;
    setTimeout(() => void checkTextsNow(), delayMs);
}

/** Every time the app is opened (cold start), shortly after the first render. */
export const checkTextsAtStartup = () => checkTextsIfDue(STARTUP_CHECK_DELAY_MS, 0);
