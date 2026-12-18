import {Preferences} from '@capacitor/preferences';
import {parseManifest, type DatasetManifest} from 'breviarium';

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
        try {
            const {value} = await Preferences.get({key: KEY});
            if (!value) return {};
            const raw = JSON.parse(value);
            return {
                active: safeManifest(raw.active),
                previous: safeManifest(raw.previous),
                lastCheckAt: typeof raw.lastCheckAt === 'number' ? raw.lastCheckAt : undefined,
            };
        } catch {
            return {};
        }
    },
    async write(state) {
        await Preferences.set({key: KEY, value: JSON.stringify(state)});
    },
};
