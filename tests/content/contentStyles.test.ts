import { describe, expect, it } from 'vitest';
import { buildContentStyles } from '../../src/extension/contentStyles';

describe('buildContentStyles', () => {
    it('includes only Hacker News badge styles in a compact stylesheet', () => {
        const styles = buildContentStyles();

        expect(styles).toContain('.fh-hn-badge');
        expect(styles).toContain('.fh-hn-badge__link:hover');
        expect(styles).toContain('font-variant-numeric:tabular-nums;');
        expect(styles).toContain('.fh-hn-badge--loading{display:none;}');
        expect(styles).toContain('.fh-hn-badge--subtle{opacity:0.35;}');
        expect(styles).toContain('.fh-hn-badge--muted{opacity:0.6;}');
        expect(styles).toContain('.fh-hn-badge--standard{opacity:1;}');
        expect(styles).toContain('.fh-hn-badge--highlight{color:#d85a00;font-weight:700;}');
        expect(styles).toContain(
            '.fh-hn-badge--subtle:hover,.fh-hn-badge--muted:hover{opacity:1;}',
        );
        expect(styles).not.toContain('\n');
    });
});
