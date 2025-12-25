const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
const memoryStore = new Map();
const safeStorage = isBrowser
    ? window.localStorage
    : {
        getItem: (key) => memoryStore.get(key) ?? null,
        setItem: (key, value) => {
            memoryStore.set(key, value);
        },
        removeItem: (key) => {
            memoryStore.delete(key);
        },
        clear: () => {
            memoryStore.clear();
        }
    };
export const readJSON = (key, defaultValue) => {
    try {
        const raw = safeStorage.getItem(key);
        return raw ? JSON.parse(raw) : defaultValue;
    }
    catch {
        return defaultValue;
    }
};
export const writeJSON = (key, value) => {
    try {
        safeStorage.setItem(key, JSON.stringify(value));
    }
    catch {
        // 在測試或不可寫環境下靜默失敗
    }
};
export const clearStorage = (key) => {
    if (!key) {
        safeStorage.clear?.();
        if (!isBrowser) {
            memoryStore.clear();
        }
        return;
    }
    if (safeStorage.removeItem) {
        safeStorage.removeItem(key);
    }
    else if (!isBrowser) {
        memoryStore.delete(key);
    }
};
