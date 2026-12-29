import {randomUUID} from 'expo-crypto';

/** Random id; also the backend's primary key for diary entries, so it must never repeat. */
export const uuid = (): string => randomUUID();
