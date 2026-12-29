import * as Crypto from 'expo-crypto';

/** SHA-256 of the bytes as lowercase hex. Hermes has no `crypto.subtle`, so expo-crypto does the work. */
export async function sha256Hex(bytes: ArrayBuffer): Promise<string> {
    const digest = await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, bytes);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
