import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    defaultOptions,
    getSynced,
    mergeExtensionOptions,
    needsToNotify,
    sendMessage,
    setSynced,
} from '../../src/extension/common';

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('sendMessage', () => {
    it('settles with an error response when the runtime disconnects', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        vi.stubGlobal('chrome', {
            runtime: {
                id: 'extension-id',
                lastError: new Error('service worker stopped'),
                sendMessage: (
                    _id: string,
                    _message: unknown,
                    _options: null,
                    callback: (response: unknown) => void,
                ) => callback(undefined),
            },
        });

        await expect(
            sendMessage('GET_HN_SUMMARY_BULK', { urls: ['https://example.com'] }),
        ).resolves.toEqual({ error: true });
    });
});

describe('mergeExtensionOptions', () => {
    it('loads only the Hacker News preference from stored options', () => {
        expect(
            mergeExtensionOptions({
                obsoleteSetting: true,
                hn: { enabled: false },
            }),
        ).toEqual({ hn: { enabled: false, scoreTonesEnabled: true } });
    });

    it('loads a saved score tone preference', () => {
        expect(
            mergeExtensionOptions({
                hn: { enabled: true, scoreTonesEnabled: false },
            }),
        ).toEqual({ hn: { enabled: true, scoreTonesEnabled: false } });
    });

    it('uses defaults when storage contains a non-object value', () => {
        expect(mergeExtensionOptions(null)).toEqual(defaultOptions);
        expect(mergeExtensionOptions({ hn: { enabled: 'yes' } })).toEqual(defaultOptions);
    });
});

describe('synced storage', () => {
    it('reads stored values and falls back when the key is absent', async () => {
        vi.stubGlobal('chrome', {
            storage: {
                sync: {
                    get: (key: string, callback: (values: Record<string, unknown>) => void) =>
                        callback(key === 'saved' ? { saved: 42 } : {}),
                },
            },
        });

        await expect(getSynced('saved', 0)).resolves.toBe(42);
        await expect(getSynced('missing', 0)).resolves.toBe(0);
    });

    it('writes and resolves the stored item', async () => {
        const set = vi.fn((_item: unknown, callback: () => void) => callback());
        vi.stubGlobal('chrome', { storage: { sync: { set } } });

        await expect(setSynced('answer', 42)).resolves.toEqual({ answer: 42 });
        expect(set).toHaveBeenCalledWith({ answer: 42 }, expect.any(Function));
    });
});

describe('needsToNotify', () => {
    it.each([
        ['', '3.0.0', true],
        ['3.0.0', '3.0.1', false],
        ['3.0.9', '3.1.0', true],
        ['3.9.0', '4.0.0', true],
    ])('compares major and minor versions: %s -> %s', (previous, current, expected) => {
        expect(needsToNotify(previous, current)).toBe(expected);
    });
});
