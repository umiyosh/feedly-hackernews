import { afterEach, describe, expect, it, vi } from 'vitest';
import { messageKeys, translate } from '../../src/extension/i18n';

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('translate', () => {
    it('delegates typed message keys and substitutions to Chrome i18n', () => {
        const getMessage = vi.fn((key: string, substitutions?: string | string[]) =>
            [key, ...(Array.isArray(substitutions) ? substitutions : [substitutions])]
                .filter(Boolean)
                .join(':'),
        );
        vi.stubGlobal('chrome', { i18n: { getMessage } });

        expect(translate(messageKeys.versionLabel, ['3.0.0'])).toBe('versionLabel:3.0.0');
        expect(getMessage).toHaveBeenCalledWith('versionLabel', ['3.0.0']);
    });

    it('returns the message key when a catalog entry is missing', () => {
        vi.stubGlobal('chrome', { i18n: { getMessage: () => '' } });

        expect(translate(messageKeys.pageLead)).toBe('pageLead');
    });
});
