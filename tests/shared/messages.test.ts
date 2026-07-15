import { describe, expect, it } from 'vitest';
import { isHnSummariesPayload, isHnSummary, isRecord } from '../../src/extension/messages';

describe('runtime message guards', () => {
    it('recognizes records and rejects null or primitive values', () => {
        expect(isRecord({})).toBe(true);
        expect(isRecord(null)).toBe(false);
        expect(isRecord('value')).toBe(false);
    });

    it('validates Hacker News payloads and summaries', () => {
        expect(isHnSummariesPayload({ urls: ['https://example.com'] })).toBe(true);
        expect(isHnSummariesPayload({ urls: [1] })).toBe(false);
        expect(isHnSummary({ nbHits: 1, maxPoints: 2, maxComments: 3 })).toBe(true);
        expect(isHnSummary({ nbHits: 1, maxPoints: 2, maxComments: 3, topStoryUrl: 4 })).toBe(
            false,
        );
    });
});
