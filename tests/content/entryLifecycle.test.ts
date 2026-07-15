import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { processEntryRender, shouldSkipEntryRender } from '../../src/extension/entryLifecycle';

beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('processEntryRender', () => {
    it('always releases the processing lock when rendering fails', async () => {
        const entry = document.createElement('article');

        await expect(
            processEntryRender({
                entry,
                url: 'https://example.com',
                render: vi.fn().mockRejectedValue(new Error('runtime disconnected')),
            }),
        ).resolves.toBe(false);
        expect(entry.hasAttribute('data-fh-entry-processed')).toBe(false);
    });

    it('prevents a second renderer while processing is in flight', async () => {
        const entry = document.createElement('article');
        entry.setAttribute('data-fh-entry-processed', 'processing');
        const render = vi.fn();

        await expect(
            processEntryRender({ entry, url: 'https://example.com', render }),
        ).resolves.toBe(false);
        expect(render).not.toHaveBeenCalled();
    });

    it('records the URL and releases the lock after a successful render', async () => {
        const entry = document.createElement('article');
        const render = vi.fn().mockResolvedValue(undefined);

        await expect(
            processEntryRender({ entry, url: 'https://example.com/new', render }),
        ).resolves.toBe(true);
        expect(render).toHaveBeenCalledOnce();
        expect(entry.getAttribute('data-fh-entry-url')).toBe('https://example.com/new');
        expect(entry.hasAttribute('data-fh-entry-processed')).toBe(false);
    });
});

describe('entry render state', () => {
    it('rerenders when the entry URL changes', () => {
        const entry = document.createElement('article');
        entry.setAttribute('data-fh-entry-url', 'https://example.com/old');
        entry.innerHTML = '<span class="fh-hn-badge"></span>';

        expect(shouldSkipEntryRender(entry, 'https://example.com/new', true)).toBe(false);
    });

    it('skips a fully rendered entry and handles disabled badge sources', () => {
        const entry = document.createElement('article');
        entry.setAttribute('data-fh-entry-url', 'https://example.com');
        entry.innerHTML = '<span class="fh-hn-badge"></span>';

        expect(shouldSkipEntryRender(entry, 'https://example.com', true)).toBe(true);
        entry.innerHTML = '';
        expect(shouldSkipEntryRender(entry, 'https://example.com', false)).toBe(true);
    });
});
