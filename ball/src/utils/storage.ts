export type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'> & {
  removeItem?: (key: string) => void;
  clear?: () => void;
};

const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

const memoryStore = new Map<string, string>();

const safeStorage: StorageAdapter = isBrowser
  ? window.localStorage
  : {
      getItem: (key: string) => memoryStore.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memoryStore.set(key, value);
      },
      removeItem: (key: string) => {
        memoryStore.delete(key);
      },
      clear: () => {
        memoryStore.clear();
      }
    };

export const readJSON = <T>(key: string, defaultValue: T): T => {
  try {
    const raw = safeStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : defaultValue;
  } catch {
    return defaultValue;
  }
};

export const writeJSON = <T>(key: string, value: T): void => {
  try {
    safeStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 在測試或不可寫環境下靜默失敗
  }
};

export const clearStorage = (key?: string): void => {
  if (!key) {
    safeStorage.clear?.();
    if (!isBrowser) {
      memoryStore.clear();
    }
    return;
  }

  if (safeStorage.removeItem) {
    safeStorage.removeItem(key);
  } else if (!isBrowser) {
    memoryStore.delete(key);
  }
};
