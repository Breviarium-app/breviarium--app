import {
    DATASET_SCHEMA_VERSION, compareVersions, datasetUrls, loadDataset, parseManifest,
    type Dataset, type DatasetManifest, type DatasetManifestFile,
} from 'breviarium';
import type {BlobStore} from './types';
import {sha256Hex} from './sha256';
import {datasetReader, isUsable, type Bundled} from './installed';
import type {StateStore} from './stateStore';

export type UpdateResult =
    | { status: 'updated'; manifest: DatasetManifest; dataset: Dataset }
    | { status: 'up-to-date' }
    /** The server only has a dataset this app version cannot read; it needs an app update. */
    | { status: 'incompatible' }
    | { status: 'failed'; error: string };

export interface UpdaterDeps {
    baseUrl: string;
    fetch: typeof fetch;
    store: BlobStore;
    state: StateStore;
    bundled: Bundled;
    /** Extra check that the new dataset really produces prayers, before it is activated. */
    smokeTest?: (dataset: Dataset) => Promise<void>;
    schema?: number;
    now?: () => number;
    concurrency?: number;
    retries?: number;
    retryDelayMs?: number;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Checks the server for newer texts and, if there are, installs them all-or-nothing:
 *
 *  1. download every file that is not already bundled/stored, verifying size and sha256;
 *  2. load them as a dataset and smoke test it, WITHOUT activating anything;
 *  3. only then write the new manifest as `active` (single commit point).
 *
 * Any failure before step 3 leaves the installed texts exactly as they were (the downloaded blobs
 * are just cache and are reused by the next attempt). Never throws.
 */
export async function checkForUpdate(deps: UpdaterDeps): Promise<UpdateResult> {
    const {store, state: stateStore, bundled} = deps;
    const schema = deps.schema ?? DATASET_SCHEMA_VERSION;
    const now = deps.now ?? Date.now;
    const urls = datasetUrls(deps.baseUrl, schema);

    try {
        const state = await stateStore.read();

        const response = await deps.fetch(urls.manifest, {cache: 'no-cache'}); // always revalidates: an unchanged manifest is a 304 with no body
        if (!response.ok) throw new Error(`manifest: HTTP ${response.status}`);
        const manifest = parseManifest(await response.json());

        if (manifest.schema !== schema) return {status: 'incompatible'};

        const installed = isUsable(state.active, bundled, schema) ? state.active : undefined;
        const current = installed ?? {version: bundled.info.version, contentHash: bundled.info.contentHash};
        if (manifest.contentHash === current.contentHash || compareVersions(manifest.version, current.version) <= 0) {
            await stateStore.write({...state, lastCheckAt: now()});
            return {status: 'up-to-date'};
        }

        // 1. Download what we do not have yet.
        const missing = new Map<string, DatasetManifestFile>();
        for (const file of manifest.files) {
            if (bundled.info.files[file.path] === file.sha256) continue;
            if (missing.has(file.sha256) || await store.has(file.sha256)) continue;
            missing.set(file.sha256, file);
        }
        await downloadAll([...missing.values()], deps, urls.file);

        // 2. Verify the complete dataset before touching the installed one.
        const dataset = await loadDataset(datasetReader(manifest, store, bundled));
        await deps.smokeTest?.(dataset);

        // 3. Commit.
        await stateStore.write({active: manifest, previous: installed, lastCheckAt: now()});
        await collectGarbage(store, [manifest, installed]).catch(error => console.warn('Texts cleanup failed:', error));

        return {status: 'updated', manifest, dataset};
    } catch (error) {
        return {status: 'failed', error: error instanceof Error ? error.message : String(error)};
    }
}

async function downloadAll(files: DatasetManifestFile[], deps: UpdaterDeps, urlOf: (sha256: string) => string): Promise<void> {
    const retries = deps.retries ?? 2;
    const retryDelayMs = deps.retryDelayMs ?? 1000;

    const downloadOne = async (file: DatasetManifestFile) => {
        for (let attempt = 0; ; attempt++) {
            try {
                const response = await deps.fetch(urlOf(file.sha256));
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const bytes = await response.arrayBuffer();
                if (bytes.byteLength !== file.size) throw new Error(`expected ${file.size} bytes, got ${bytes.byteLength}`);
                if (await sha256Hex(bytes) !== file.sha256) throw new Error('sha256 mismatch');
                await deps.store.put(file.sha256, new TextDecoder('utf-8', {fatal: true}).decode(bytes));
                return;
            } catch (error) {
                if (attempt >= retries) {
                    throw new Error(`${file.path}: ${error instanceof Error ? error.message : error}`);
                }
                await sleep(retryDelayMs * 2 ** attempt);
            }
        }
    };

    // Small worker pool; the first failure rejects and the remaining workers stop picking up files.
    const queue = [...files];
    let failed = false;
    const worker = async () => {
        for (let file = queue.shift(); file && !failed; file = queue.shift()) {
            try {
                await downloadOne(file);
            } catch (error) {
                failed = true;
                throw error;
            }
        }
    };
    await Promise.all(Array.from({length: Math.min(deps.concurrency ?? 4, files.length)}, worker));
}

/** Removes downloaded files no kept manifest refers to. */
async function collectGarbage(store: BlobStore, keep: (DatasetManifest | undefined)[]): Promise<void> {
    const referenced = new Set(keep.flatMap(m => m?.files.map(f => f.sha256) ?? []));
    for (const key of await store.keys()) {
        if (!referenced.has(key)) await store.delete(key);
    }
}
