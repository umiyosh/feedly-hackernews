import { messageKeys, translate } from './i18n';
import type { HnSummary } from './messages';

export interface HnBadgePresentation {
    text: string;
    title: string;
    tone: HnScoreTone;
}

export type HnScoreTone = 'subtle' | 'muted' | 'standard' | 'highlight';

export const getHnScoreTone = (score: number, enabled = true): HnScoreTone => {
    if (!enabled) {
        return 'standard';
    }
    if (score < 20) {
        return 'subtle';
    }
    if (score < 100) {
        return 'muted';
    }
    if (score < 500) {
        return 'standard';
    }
    return 'highlight';
};

export const hasPositiveHnScore = (summary: HnSummary): boolean => summary.maxPoints > 0;

export const buildHnBadgePresentation = (
    summary: HnSummary,
    scoreTonesEnabled = true,
): HnBadgePresentation => {
    const score = String(summary.maxPoints);
    return {
        text: translate(messageKeys.scoreLabel, [score]),
        title: translate(messageKeys.badgeTooltip, [score]),
        tone: getHnScoreTone(summary.maxPoints, scoreTonesEnabled),
    };
};
