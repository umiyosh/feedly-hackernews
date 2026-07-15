import { describe, expect, it, vi } from 'vitest';
import { createSessionCache, type SessionStorageArea } from '../../src/extension/sessionCache';

interface CountValue {
    count?: number;
    nbHits?: number;
}

const isCountValue = (value: unknown): value is CountValue =>
    typeof value === 'object' && value !== null;

const createStorage = () => {
    const values: Record<string, unknown> = {};
    const storage = {
        get: vi.fn(async (key: string | string[] | null) =>
            key === null || Array.isArray(key) ? { ...values } : { [key]: values[key] },
        ),
        set: vi.fn(async (items: Record<string, unknown>) => {
            Object.assign(values, items);
        }),
        remove: vi.fn(async (keys: string | string[]) => {
            const removedKeys = Array.isArray(keys) ? keys : [keys];
            removedKeys.forEach((key) => delete values[key]);
        }),
    } satisfies SessionStorageArea;
    return storage;
};

describe('createSessionCache', () => {
    it('reads values written during the same browser session', async () => {
        const storage = createStorage();
        const cache = createSessionCache({
            storage,
            namespace: 'test',
            ttlMs: 1_000,
            isValue: isCountValue,
        });

        await cache.set('https://example.com', { count: 2 });

        await expect(cache.get('https://example.com')).resolves.toEqual({ count: 2 });
    });

    it('removes and misses expired values', async () => {
        const storage = createStorage();
        let now = 1_000;
        const cache = createSessionCache({
            storage,
            namespace: 'hn',
            ttlMs: 100,
            isValue: isCountValue,
            now: () => now,
        });
        await cache.set('https://example.com', { nbHits: 1 });

        now = 1_101;

        await expect(cache.get('https://example.com')).resolves.toBeUndefined();
        expect(storage.remove).toHaveBeenCalledOnce();
    });

    it('prunes expired namespace entries when a new value is written', async () => {
        const storage = createStorage();
        let now = 1_000;
        const cache = createSessionCache({
            storage,
            namespace: 'hn',
            ttlMs: 100,
            isValue: isCountValue,
            now: () => now,
        });
        await cache.set('https://example.com/old', { nbHits: 1 });

        now = 1_101;
        await cache.set('https://example.com/new', { nbHits: 2 });

        expect(storage.remove).toHaveBeenCalledWith(['hn:https://example.com/old']);
        await expect(cache.get('https://example.com/old')).resolves.toBeUndefined();
        await expect(cache.get('https://example.com/new')).resolves.toEqual({ nbHits: 2 });
    });
});
