import {parseManifest, type DatasetManifest} from 'breviarium';
import {storage} from '@/lib/storage';

/** What is installed on the device. The `active` manifest is the single commit point of an update. */
export interface TextsState {
    /** Downloaded dataset in use (when newer than the bundled one). */
    active?: DatasetManifest;
    /** The one before, kept to fall back to if `active` can't be loaded. */
    previous?: DatasetManifest;
    /** Last time a check reached the server successfully (ms since epoch). */
    lastCheckAt?: number;
}

export interface StateStore {
    read(): Promise<TextsState>;
    write(state: TextsState): Promise<void>;
}

const KEY = 'texts.state';

const safeManifest = (value: unknown): DatasetManifest | undefined => {
    if (!value) return undefined;
    try {
        return parseManifest(value);
    } catch {
        return undefined;
    }
};

export const preferencesStateStore: StateStore = {
    async read() {
        const raw = await storage.get<Record<string, unknown>>(KEY);
        if (!raw) return {};
        return {
            active: safeManifest(raw.active),
            previous: safeManifest(raw.previous),
            lastCheckAt: typeof raw.lastCheckAt === 'number' ? raw.lastCheckAt : undefined,
        };
    },
    async write(state) {
        await storage.set(KEY, state);
    },
};
