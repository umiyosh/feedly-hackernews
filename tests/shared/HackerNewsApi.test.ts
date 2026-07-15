import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    buildHnRequestUrl,
    buildHnSearchUrl,
    fetchHnSummary,
    normalizeHnResponse,
    requestHnSummaries,
} from '../../src/extension/HackerNewsApi';

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('HackerNewsApi', () => {
    it('builds constrained search and request URLs', () => {
        const target = 'https://example.com/post?a=1';
        const request = new URL(buildHnRequestUrl(target));

        expect(buildHnSearchUrl(target)).toContain(encodeURIComponent(target));
        expect(request.searchParams.get('query')).toBe(target);
        expect(request.searchParams.get('tags')).toBe('story');
        expect(request.searchParams.get('numericFilters')).toBe('points>0');
    });

    it('normalizes malformed and populated responses', () => {
        expect(normalizeHnResponse()).toEqual({
            nbHits: 0,
            maxPoints: 0,
            maxComments: 0,
            topStoryUrl: undefined,
        });
        expect(
            normalizeHnResponse({
                nbHits: 2,
                hits: [
                    { objectID: 'one', points: 10, num_comments: 5 },
                    { objectID: 'two', points: 20, num_comments: 3 },
                ],
            }),
        ).toEqual({
            nbHits: 2,
            maxPoints: 20,
            maxComments: 5,
            topStoryUrl: 'https://news.ycombinator.com/item?id=two',
        });
    });

    it('fetches and normalizes a summary', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({ nbHits: 1, hits: [{ objectID: '42', points: 8 }] }),
            }),
        );

        await expect(fetchHnSummary('https://example.com')).resolves.toMatchObject({
            nbHits: 1,
            maxPoints: 8,
        });
        expect(fetch).toHaveBeenCalledWith(expect.stringContaining('hn.algolia.com'), {
            method: 'GET',
            cache: 'no-cache',
        });
    });

    it('returns null for an empty target and rejects HTTP failures', async () => {
        await expect(fetchHnSummary('')).resolves.toBeNull();
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));
        await expect(fetchHnSummary('https://example.com')).rejects.toThrow(
            'HN API responded with 503',
        );
    });

    it('batches summaries through the extension runtime', async () => {
        vi.stubGlobal('chrome', {
            runtime: {
                id: 'extension-id',
                lastError: null,
                sendMessage: (
                    _id: string,
                    _message: unknown,
                    _options: chrome.runtime.MessageOptions,
                    callback: (response: unknown) => void,
                ) =>
                    callback({
                        summaries: {
                            'https://example.com': {
                                nbHits: 1,
                                maxPoints: 0,
                                maxComments: 0,
                            },
                        },
                    }),
            },
        });

        await expect(requestHnSummaries(['https://example.com'])).resolves.toEqual({
            'https://example.com': { nbHits: 1, maxPoints: 0, maxComments: 0 },
        });
    });

    it('falls back to an empty result without runtime access or on runtime error', async () => {
        await expect(requestHnSummaries([])).resolves.toEqual({});
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        vi.stubGlobal('chrome', {
            runtime: {
                id: 'extension-id',
                lastError: new Error('disconnected'),
                sendMessage: (
                    _id: string,
                    _message: unknown,
                    _options: chrome.runtime.MessageOptions,
                    callback: (response: unknown) => void,
                ) => callback(undefined),
            },
        });

        await expect(requestHnSummaries(['https://example.com'])).resolves.toEqual({});
        expect(warn).toHaveBeenCalledWith(
            '[Feedly Hacker News] Failed to request HN summaries',
            expect.any(Error),
        );
    });
});
