import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHnSummaryClient } from '../../src/extension/hnSummaryClient';
import type { HnSummary } from '../../src/extension/messages';

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('createHnSummaryClient', () => {
    it('batches pending URLs and caches successful zero-hit responses', async () => {
        vi.useFakeTimers();
        const requestSummaries = vi.fn<[string[]], Promise<Record<string, HnSummary | null>>>(
            async (urls) => ({
                [urls[0]]: { nbHits: 0, maxPoints: 0, maxComments: 0 },
            }),
        );
        const client = createHnSummaryClient({ requestSummaries, delay: 10 });

        const first = client.get('https://example.com');
        await vi.advanceTimersByTimeAsync(10);
        await expect(first).resolves.toMatchObject({ nbHits: 0 });
        await expect(client.get('https://example.com')).resolves.toMatchObject({ nbHits: 0 });
        expect(requestSummaries).toHaveBeenCalledTimes(1);
    });

    it('does not cache a failed batch and retries on the next request', async () => {
        vi.useFakeTimers();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const requestSummaries = vi
            .fn<[string[]], Promise<Record<string, HnSummary | null>>>()
            .mockRejectedValueOnce(new Error('worker stopped'))
            .mockResolvedValueOnce({
                'https://example.com': { nbHits: 2, maxPoints: 0, maxComments: 0 },
            });
        const client = createHnSummaryClient({ requestSummaries, delay: 10 });

        const first = client.get('https://example.com');
        await vi.advanceTimersByTimeAsync(10);
        await expect(first).resolves.toBeNull();

        const retry = client.get('https://example.com');
        await vi.advanceTimersByTimeAsync(10);
        await expect(retry).resolves.toMatchObject({ nbHits: 2 });
        expect(requestSummaries).toHaveBeenCalledTimes(2);
    });
});
