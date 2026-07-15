import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    loadHackerNewsSettings,
    saveHackerNewsSettings,
} from '../../src/extension/hackerNewsSettings';

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('Hacker News settings', () => {
    it('loads the existing Hacker News preference', async () => {
        vi.stubGlobal('chrome', {
            storage: {
                sync: {
                    get: (_key: string, callback: (values: Record<string, unknown>) => void) =>
                        callback({
                            options: { hn: { enabled: false, scoreTonesEnabled: false } },
                        }),
                },
            },
        });

        await expect(loadHackerNewsSettings()).resolves.toEqual({
            enabled: false,
            scoreTonesEnabled: false,
        });
    });

    it('stores only the Hacker News setting', async () => {
        const existingOptions = {
            obsoleteSetting: true,
            hn: { enabled: false },
        };
        const set = vi.fn((_item: unknown, callback: () => void) => callback());
        vi.stubGlobal('chrome', {
            storage: {
                sync: {
                    get: (_key: string, callback: (values: Record<string, unknown>) => void) =>
                        callback({ options: existingOptions }),
                    set,
                },
            },
        });

        await expect(
            saveHackerNewsSettings({ enabled: true, scoreTonesEnabled: false }),
        ).resolves.toEqual({ hn: { enabled: true, scoreTonesEnabled: false } });
        expect(set).toHaveBeenCalledWith(
            {
                options: { hn: { enabled: true, scoreTonesEnabled: false } },
            },
            expect.any(Function),
        );
    });
});
