import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    buildHnBadgePresentation,
    getHnScoreTone,
    hasPositiveHnScore,
} from '../../src/extension/hnBadgePresentation';

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('HN badge presentation', () => {
    it('renders the highest Hacker News score instead of the post count', () => {
        vi.stubGlobal('chrome', {
            i18n: {
                getMessage: (key: string, substitutions?: string | string[]) => {
                    const [score = '0'] = Array.isArray(substitutions)
                        ? substitutions
                        : [substitutions];
                    return key === 'scoreLabel' ? `${score} pts` : `Hacker News: ${score} points`;
                },
            },
        });

        expect(buildHnBadgePresentation({ nbHits: 3, maxPoints: 123, maxComments: 45 })).toEqual({
            text: '123 pts',
            title: 'Hacker News: 123 points',
            tone: 'standard',
        });
    });

    it.each([
        [1, 'subtle'],
        [19, 'subtle'],
        [20, 'muted'],
        [99, 'muted'],
        [100, 'standard'],
        [499, 'standard'],
        [500, 'highlight'],
    ] as const)('uses the expected visual tone for a score of %i', (score, expectedTone) => {
        expect(getHnScoreTone(score)).toBe(expectedTone);
    });

    it('uses the standard tone when score-based colors are disabled', () => {
        expect(getHnScoreTone(500, false)).toBe('standard');
    });

    it('only displays summaries with a positive score', () => {
        expect(hasPositiveHnScore({ nbHits: 2, maxPoints: 0, maxComments: 4 })).toBe(false);
        expect(hasPositiveHnScore({ nbHits: 1, maxPoints: 8, maxComments: 0 })).toBe(true);
    });
});
