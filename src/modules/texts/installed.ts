import {compareVersions, loadDataset, type BundledDatasetInfo, type Dataset, type DatasetFileReader, type DatasetManifest} from 'breviarium';
import type {BlobStore} from './blobStore.ts';
import type {StateStore} from './stateStore.ts';

/** The texts embedded in the app binary: the offline floor and the source of unchanged files. */
export interface Bundled {
    info: BundledDatasetInfo;
    loadFile: DatasetFileReader;
}

/** A downloaded manifest is only used if it is for this schema and newer than the bundled texts. */
export const isUsable = (manifest: DatasetManifest | undefined, bundled: Bundled, schema: number): manifest is DatasetManifest =>
    !!manifest && manifest.schema === schema && compareVersions(manifest.version, bundled.info.version) > 0;

/**
 * Reads a dataset file for `manifest`: from the bundle when it is byte-identical to the bundled one
 * (no I/O, and nothing had to be downloaded for it), otherwise from the downloaded blobs.
 */
export const datasetReader = (manifest: DatasetManifest, store: BlobStore, bundled: Bundled): DatasetFileReader => {
    const entries = new Map(manifest.files.map(f => [f.path, f]));
    return async path => {
        const entry = entries.get(path);
        if (!entry) throw new Error(`"${path}" is not part of the manifest`);
        if (bundled.info.files[path] === entry.sha256) return bundled.loadFile(path);
        const text = await store.get(entry.sha256);
        if (text === undefined) throw new Error(`"${path}" is not downloaded`);
        return JSON.parse(text);
    };
};

export interface InstalledDataset {
    dataset: Dataset;
    manifest: DatasetManifest;
}

/**
 * Loads the downloaded dataset to use at startup, or undefined to use the bundled one. Falls back
 * from `active` to `previous`; if neither loads (e.g. the OS evicted the storage) the state is
 * cleared so the next check downloads again.
 */
export async function loadInstalledDataset(deps: { state: StateStore; store: BlobStore; bundled: Bundled; schema: number }): Promise<InstalledDataset | undefined> {
    const {state: stateStore, store, bundled, schema} = deps;
    const state = await stateStore.read();
    const candidates = [state.active, state.previous].filter((m): m is DatasetManifest => isUsable(m, bundled, schema));

    for (const [index, manifest] of candidates.entries()) {
        try {
            const dataset = await loadDataset(datasetReader(manifest, store, bundled));
            if (index > 0) {
                console.warn(`Texts v${state.active?.version} could not be loaded, using v${manifest.version}`);
                await stateStore.write({...state, active: manifest, previous: undefined});
            }
            return {dataset, manifest};
        } catch (error) {
            console.warn(`Downloaded texts v${manifest.version} unusable:`, error);
        }
    }

    if (state.active || state.previous) {
        // Stale/unusable downloads (older than the bundle after an app update, or lost): start clean.
        await stateStore.write({lastCheckAt: undefined});
    }
    return undefined;
}
