import AsyncStorage from '@react-native-async-storage/async-storage';

/** JSON key/value storage (replaces Capacitor Preferences). Never throws. */
export const storage = {
  async get<T>(key: string): Promise<T | undefined> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? (JSON.parse(value) as T) : undefined;
    } catch (error) {
      console.warn(`storage.get(${key}) failed`, error);
      return undefined;
    }
  },
  async set(key: string, value: unknown): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`storage.set(${key}) failed`, error);
    }
  },
  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(key).catch(() => undefined);
  },
};
