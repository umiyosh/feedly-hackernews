import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { createBackgroundHandlers } from '../../src/extension/backgroundHandlers';
import type { HnSummary } from '../../src/extension/messages';
import type { AsyncCache } from '../../src/extension/sessionCache';

interface TestCache<Value> extends AsyncCache<Value> {
    get: Mock<[string], Promise<Value | undefined>>;
    set: Mock<[string, Value], Promise<void>>;
}

const createCache = <Value>(): TestCache<Value> => {
    const values = new Map<string, Value>();
    return {
        get: vi.fn(async (key: string) => values.get(key)),
        set: vi.fn(async (key: string, value: Value) => {
            values.set(key, value);
        }),
    };
};

beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('createBackgroundHandlers', () => {
    it('uses a successful cached Hacker News value', async () => {
        const hnCache = createCache<HnSummary>();
        await hnCache.set('https://example.com', {
            nbHits: 2,
            maxPoints: 0,
            maxComments: 0,
        });
        const fetchHnSummary = vi.fn();
        const handlers = createBackgroundHandlers({ fetchHnSummary, hnCache });

        await expect(handlers.getHnSummaries({ urls: ['https://example.com'] })).resolves.toEqual({
            summaries: {
                'https://example.com': { nbHits: 2, maxPoints: 0, maxComments: 0 },
            },
        });
        expect(fetchHnSummary).not.toHaveBeenCalled();
    });

    it('returns empty summaries for empty URLs and ignores null results', async () => {
        const handlers = createBackgroundHandlers({
            fetchHnSummary: vi.fn().mockResolvedValue(null),
            hnCache: createCache<HnSummary>(),
        });

        await expect(handlers.getHnSummaries({})).resolves.toEqual({ summaries: {} });
        await expect(handlers.getHnSummaries({ urls: ['https://example.com'] })).resolves.toEqual({
            summaries: {},
        });
    });

    it('does not cache a transient failure and retries it', async () => {
        const hnCache = createCache<HnSummary>();
        const fetchHnSummary = vi
            .fn()
            .mockRejectedValueOnce(new Error('temporary outage'))
            .mockResolvedValueOnce({ nbHits: 1, maxPoints: 0, maxComments: 0 });
        const handlers = createBackgroundHandlers({ fetchHnSummary, hnCache });
        const payload = { urls: ['https://example.com'] };

        await expect(handlers.getHnSummaries(payload)).resolves.toEqual({ summaries: {} });
        await expect(handlers.getHnSummaries(payload)).resolves.toEqual({
            summaries: {
                'https://example.com': { nbHits: 1, maxPoints: 0, maxComments: 0 },
            },
        });
        expect(fetchHnSummary).toHaveBeenCalledTimes(2);
        expect(hnCache.set).toHaveBeenCalledTimes(1);
    });

    it('returns fetched data when a cache write fails', async () => {
        const hnCache = createCache<HnSummary>();
        hnCache.set.mockRejectedValue(new Error('session quota exceeded'));
        const handlers = createBackgroundHandlers({
            fetchHnSummary: vi.fn().mockResolvedValue({ nbHits: 3, maxPoints: 0, maxComments: 0 }),
            hnCache,
        });

        await expect(handlers.getHnSummaries({ urls: ['https://example.com'] })).resolves.toEqual({
            summaries: {
                'https://example.com': { nbHits: 3, maxPoints: 0, maxComments: 0 },
            },
        });
    });
});
