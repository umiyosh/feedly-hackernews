export const HN_SUMMARY_ACTION = 'GET_HN_SUMMARY_BULK' as const;

export interface HnSummary {
    nbHits: number;
    maxPoints: number;
    maxComments: number;
    topStoryUrl?: string;
}

export interface HnSummariesPayload {
    urls: string[];
}

export interface HnSummariesResponse {
    summaries: Record<string, HnSummary | null>;
}

interface RuntimeProtocol {
    [HN_SUMMARY_ACTION]: {
        payload: HnSummariesPayload;
        response: HnSummariesResponse;
    };
}

export type RuntimeAction = keyof RuntimeProtocol;
export type RuntimePayload<Action extends RuntimeAction> = RuntimeProtocol[Action]['payload'];
export type RuntimeResponse<Action extends RuntimeAction> = RuntimeProtocol[Action]['response'];

export interface RuntimeFailure {
    error: true;
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;

export const isHnSummariesPayload = (value: unknown): value is HnSummariesPayload =>
    isRecord(value) &&
    Array.isArray(value.urls) &&
    value.urls.every((url) => typeof url === 'string');

export const isHnSummary = (value: unknown): value is HnSummary =>
    isRecord(value) &&
    typeof value.nbHits === 'number' &&
    typeof value.maxPoints === 'number' &&
    typeof value.maxComments === 'number' &&
    (value.topStoryUrl === undefined || typeof value.topStoryUrl === 'string');
