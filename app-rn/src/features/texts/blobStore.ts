import {Directory, File, Paths} from 'expo-file-system';
import type {BlobStore} from './types';

/**
 * File system implementation: one file per sha256 in the app's document directory. A write goes to a
 * temporary file that is renamed on success, so a crash never leaves a half written blob behind.
 */
export function createBlobStore(): BlobStore {
    const dir = new Directory(Paths.document, 'breviarium-texts');
    const ensureDir = () => dir.create({idempotent: true, intermediates: true});
    const fileOf = (key: string) => new File(dir, `${key}.json`);

    return {
        async get(key) {
            const file = fileOf(key);
            return file.exists ? await file.text() : undefined;
        },
        async has(key) {
            return fileOf(key).exists;
        },
        async put(key, value) {
            ensureDir();
            const tmp = new File(dir, `${key}.tmp`);
            if (tmp.exists) tmp.delete();
            tmp.write(value);
            const target = fileOf(key);
            if (target.exists) target.delete();
            tmp.rename(`${key}.json`);
        },
        async delete(key) {
            const file = fileOf(key);
            if (file.exists) file.delete();
        },
        async keys() {
            if (!dir.exists) return [];
            return dir.list().flatMap(entry => entry instanceof File && entry.name.endsWith('.json') ? [entry.name.slice(0, -5)] : []);
        },
    };
}
