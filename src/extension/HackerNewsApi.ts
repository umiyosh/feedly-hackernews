import {
    HN_SUMMARY_ACTION,
    isHnSummary,
    isRecord,
    type HnSummariesResponse,
    type HnSummary,
} from './messages';

export type { HnSummary } from './messages';

const HN_ENDPOINT = 'https://hn.algolia.com/api/v1/search';
const HN_SEARCH_PAGE = 'https://hn.algolia.com/';

interface HnHit {
    objectID?: string;
    points?: number;
    num_comments?: number;
}

const normalizeHit = (value: unknown): HnHit | null => {
    if (!isRecord(value)) {
        return null;
    }
    return {
        objectID: typeof value.objectID === 'string' ? value.objectID : undefined,
        points: typeof value.points === 'number' ? value.points : undefined,
        num_comments: typeof value.num_comments === 'number' ? value.num_comments : undefined,
    };
};

const normalizeSummariesResponse = (value: unknown): Record<string, HnSummary | null> => {
    if (!isRecord(value) || !isRecord(value.summaries)) {
        return {};
    }
    return Object.fromEntries(
        Object.entries(value.summaries).filter(
            (entry): entry is [string, HnSummary | null] =>
                entry[1] === null || isHnSummary(entry[1]),
        ),
    );
};

export const buildHnSearchUrl = (targetUrl: string): string => {
    const query = encodeURIComponent(targetUrl);
    return `${HN_SEARCH_PAGE}?query=${query}&type=story`;
};

export const buildHnRequestUrl = (targetUrl: string): string => {
    const endpoint = new URL(HN_ENDPOINT);
    endpoint.searchParams.set('query', targetUrl);
    endpoint.searchParams.set('tags', 'story');
    endpoint.searchParams.set('restrictSearchableAttributes', 'url');
    endpoint.searchParams.set('numericFilters', 'points>0');
    endpoint.searchParams.set('hitsPerPage', '50');
    return endpoint.toString();
};

export const normalizeHnResponse = (payload: unknown = {}): HnSummary => {
    const record = isRecord(payload) ? payload : {};
    const nbHits = typeof record.nbHits === 'number' ? record.nbHits : 0;
    const hits = Array.isArray(record.hits)
        ? record.hits.map(normalizeHit).filter((hit): hit is HnHit => hit !== null)
        : [];
    let maxPoints = 0;
    let maxComments = 0;
    let topStoryId: string | undefined;

    hits.forEach((hit) => {
        const points = hit.points ?? 0;
        const comments = hit.num_comments ?? 0;
        if (points >= maxPoints) {
            maxPoints = points;
            topStoryId = hit.objectID;
        }
        if (comments > maxComments) {
            maxComments = comments;
        }
    });

    return {
        nbHits,
        maxPoints,
        maxComments,
        topStoryUrl: topStoryId ? `https://news.ycombinator.com/item?id=${topStoryId}` : undefined,
    };
};

export const fetchHnSummary = async (targetUrl: string): Promise<HnSummary | null> => {
    if (!targetUrl) {
        return null;
    }
    const response = await fetch(buildHnRequestUrl(targetUrl), {
        method: 'GET',
        cache: 'no-cache',
    });
    if (!response.ok) {
        throw new Error(`HN API responded with ${response.status}`);
    }
    const payload: unknown = await response.json();
    return normalizeHnResponse(payload);
};

export const requestHnSummaries = (
    urls: string[] = [],
): Promise<Record<string, HnSummary | null>> => {
    if (!urls.length || !chrome.runtime.id) {
        return Promise.resolve({});
    }
    return new Promise((resolve) => {
        chrome.runtime.sendMessage(
            chrome.runtime.id,
            { action: HN_SUMMARY_ACTION, payload: { urls } },
            {},
            (response: unknown) => {
                if (chrome.runtime.lastError) {
                    console.warn(
                        '[Feedly Hacker News] Failed to request HN summaries',
                        chrome.runtime.lastError,
                    );
                    resolve({});
                    return;
                }
                const summaries: HnSummariesResponse['summaries'] =
                    normalizeSummariesResponse(response);
                resolve(summaries);
            },
        );
    });
};
