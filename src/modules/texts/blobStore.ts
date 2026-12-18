/** Content-addressed storage for downloaded dataset files: key = sha256, value = the JSON text. */
export interface BlobStore {
    get(key: string): Promise<string | undefined>;
    has(key: string): Promise<boolean>;
    /** Atomic: after it resolves the whole value is stored, if it rejects nothing is. */
    put(key: string, value: string): Promise<void>;
    delete(key: string): Promise<void>;
    keys(): Promise<string[]>;
}

const DB_NAME = 'breviarium-texts';
const STORE = 'blobs';

/**
 * IndexedDB implementation. Used instead of a native filesystem plugin so no native build changes
 * are needed. The OS may evict it under storage pressure; the loader then falls back to the
 * bundled texts and the updater downloads again.
 */
export function createIndexedDbBlobStore(): BlobStore {
    let dbPromise: Promise<IDBDatabase> | undefined;

    const open = (): Promise<IDBDatabase> => {
        dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, 1);
            request.onupgradeneeded = () => request.result.createObjectStore(STORE);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
            request.onblocked = () => reject(new Error('IndexedDB open blocked'));
        }).catch(error => {
            dbPromise = undefined; // allow a retry on the next call
            throw error;
        });
        return dbPromise!;
    };

    const run = async <T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
        const db = await open();
        return new Promise<T>((resolve, reject) => {
            const tx = db.transaction(STORE, mode);
            const request = work(tx.objectStore(STORE));
            // Resolve on transaction completion (not request success) so a write is durable when we return.
            tx.oncomplete = () => resolve(request.result);
            tx.onerror = () => reject(tx.error ?? request.error);
            tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
        });
    };

    return {
        get: async key => (await run<string | undefined>('readonly', s => s.get(key))) ?? undefined,
        has: async key => (await run<number>('readonly', s => s.count(key))) > 0,
        put: async (key, value) => void await run('readwrite', s => s.put(value, key)),
        delete: async key => void await run('readwrite', s => s.delete(key)),
        keys: async () => (await run<IDBValidKey[]>('readonly', s => s.getAllKeys())).map(String),
    };
}
