import { isRecord } from './messages';

export interface AsyncCache<Value> {
    get: (key: string) => Promise<Value | undefined>;
    set: (key: string, value: Value) => Promise<void>;
}

export interface SessionStorageArea {
    get: (keys: string | string[] | null) => Promise<Record<string, unknown>>;
    set: (items: Record<string, unknown>) => Promise<void>;
    remove: (keys: string | string[]) => Promise<void>;
}

interface SessionCacheOptions<Value> {
    storage: SessionStorageArea;
    namespace: string;
    ttlMs: number;
    isValue: (value: unknown) => value is Value;
    now?: () => number;
}

interface StoredValue<Value> {
    value: Value;
    expiresAt: number;
}

const isStoredValue = <Value>(
    value: unknown,
    isValue: (candidate: unknown) => candidate is Value,
): value is StoredValue<Value> =>
    isRecord(value) && typeof value.expiresAt === 'number' && isValue(value.value);

/**
 * Creates a TTL cache backed by chrome.storage.session so values survive
 * Manifest V3 service-worker restarts without persisting across browser sessions.
 */
export const createSessionCache = <Value>({
    storage,
    namespace,
    ttlMs,
    isValue,
    now = Date.now,
}: SessionCacheOptions<Value>): AsyncCache<Value> => {
    const storageKey = (key: string): string => `${namespace}:${key}`;
    const keyPrefix = `${namespace}:`;

    const pruneExpired = async (): Promise<void> => {
        const values = await storage.get(null);
        const expiredKeys = Object.entries(values)
            .filter(
                ([key, cached]) =>
                    key.startsWith(keyPrefix) &&
                    isRecord(cached) &&
                    typeof cached.expiresAt === 'number' &&
                    cached.expiresAt <= now(),
            )
            .map(([key]) => key);
        if (expiredKeys.length) {
            await storage.remove(expiredKeys);
        }
    };

    return {
        get: async (key: string): Promise<Value | undefined> => {
            const keyName = storageKey(key);
            const values = await storage.get(keyName);
            const cached = values[keyName];
            if (!isStoredValue(cached, isValue)) {
                return undefined;
            }
            if (cached.expiresAt <= now()) {
                await storage.remove(keyName);
                return undefined;
            }
            return cached.value;
        },
        set: async (key: string, value: Value): Promise<void> => {
            await pruneExpired();
            await storage.set({
                [storageKey(key)]: {
                    value,
                    expiresAt: now() + ttlMs,
                },
            });
        },
    };
};
