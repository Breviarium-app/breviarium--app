/** Content-addressed storage for downloaded dataset files: key = sha256, value = the JSON text. */
export interface BlobStore {
    get(key: string): Promise<string | undefined>;
    has(key: string): Promise<boolean>;
    /** Atomic: after it resolves the whole value is stored, if it rejects nothing is. */
    put(key: string, value: string): Promise<void>;
    delete(key: string): Promise<void>;
    keys(): Promise<string[]>;
}
