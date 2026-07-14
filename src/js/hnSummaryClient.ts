import type { HnSummary } from './messages';

interface HnSummaryClientOptions {
    requestSummaries: (urls: string[]) => Promise<Record<string, HnSummary | null>>;
    enabled?: () => boolean;
    delay?: number;
}

export interface HnSummaryClient {
    get: (url: string) => Promise<HnSummary | null>;
}

export const createHnSummaryClient = ({
    requestSummaries,
    enabled = () => true,
    delay = 120,
}: HnSummaryClientOptions): HnSummaryClient => {
    const cache = new Map<string, HnSummary | null>();
    const pendingResolvers = new Map<string, Array<(value: HnSummary | null) => void>>();
    const pendingUrls = new Set<string>();
    let batchTimer: ReturnType<typeof setTimeout> | null = null;

    const schedule = () => {
        if (batchTimer || !enabled()) {
            return;
        }
        batchTimer = setTimeout(() => {
            void flush();
        }, delay);
    };

    const flush = async (): Promise<void> => {
        const urls = Array.from(pendingUrls);
        pendingUrls.clear();
        batchTimer = null;
        if (!urls.length) {
            return;
        }

        let summaries: Record<string, HnSummary | null> = {};
        try {
            summaries = await requestSummaries(urls);
        } catch (error) {
            console.error('[Feedly Hacker News] Failed to fetch Hacker News summaries', error);
        }

        urls.forEach((url) => {
            const succeeded = Object.prototype.hasOwnProperty.call(summaries, url);
            const summary = succeeded ? summaries[url] : null;
            if (succeeded) {
                cache.set(url, summary);
            }
            const resolvers = pendingResolvers.get(url) || [];
            pendingResolvers.delete(url);
            resolvers.forEach((resolve) => resolve(summary));
        });
    };

    const get = (url: string): Promise<HnSummary | null> => {
        if (!enabled() || !url) {
            return Promise.resolve(null);
        }
        if (cache.has(url)) {
            return Promise.resolve(cache.get(url) ?? null);
        }
        return new Promise((resolve) => {
            const resolvers = pendingResolvers.get(url) || [];
            resolvers.push(resolve);
            pendingResolvers.set(url, resolvers);
            pendingUrls.add(url);
            schedule();
        });
    };

    return { get };
};
