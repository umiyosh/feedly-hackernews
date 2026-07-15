import { type HnSummariesPayload, type HnSummariesResponse, type HnSummary } from './messages';
import type { AsyncCache } from './sessionCache';

interface BackgroundHandlerDependencies {
    fetchHnSummary: (url: string) => Promise<HnSummary | null>;
    hnCache: AsyncCache<HnSummary>;
}

export const createBackgroundHandlers = ({
    fetchHnSummary,
    hnCache,
}: BackgroundHandlerDependencies) => {
    const readCache = async (key: string): Promise<HnSummary | undefined> => {
        try {
            return await hnCache.get(key);
        } catch (error) {
            console.warn(`[Feedly Hacker News] Failed to read cache for ${key}`, error);
            return undefined;
        }
    };

    const writeCache = async (key: string, value: HnSummary): Promise<void> => {
        try {
            await hnCache.set(key, value);
        } catch (error) {
            console.warn(`[Feedly Hacker News] Failed to write cache for ${key}`, error);
        }
    };

    const getHnSummaries = async (
        payload: Partial<HnSummariesPayload>,
    ): Promise<HnSummariesResponse> => {
        const urls = Array.isArray(payload.urls) ? [...new Set(payload.urls.filter(Boolean))] : [];
        const summaries: Record<string, HnSummary | null> = {};

        await Promise.all(
            urls.map(async (url) => {
                const cached = await readCache(url);
                if (cached !== undefined) {
                    summaries[url] = cached;
                    return;
                }
                try {
                    const summary = await fetchHnSummary(url);
                    if (summary !== null) {
                        await writeCache(url, summary);
                        summaries[url] = summary;
                    }
                } catch (error) {
                    console.warn(
                        `[Feedly Hacker News] Failed to fetch HN summary for ${url}`,
                        error,
                    );
                }
            }),
        );

        return { summaries };
    };

    return { getHnSummaries };
};
