import { afterEach, describe, expect, it, vi } from 'vitest';
import { startFeedlyEntryObserver } from '../../src/extension/feedlyEntryObserver';

afterEach(() => {
    document.body.innerHTML = '';
});

describe('Feedly entry observation', () => {
    it('processes entries that already exist when observation starts', () => {
        document.body.innerHTML = `
            <article class="entry"></article>
            <article class="u100Entry"></article>
        `;
        const entry = document.querySelector('.entry');
        const u100Entry = document.querySelector('.u100Entry');
        const onEntry = vi.fn();
        const onU100Entry = vi.fn();

        const observer = startFeedlyEntryObserver(document.body, { onEntry, onU100Entry });

        expect(onEntry).toHaveBeenCalledOnce();
        expect(onEntry).toHaveBeenCalledWith(entry);
        expect(onU100Entry).toHaveBeenCalledOnce();
        expect(onU100Entry).toHaveBeenCalledWith(u100Entry);
        observer.disconnect();
    });

    it('continues processing entries added after observation starts', async () => {
        const onEntry = vi.fn();
        const onU100Entry = vi.fn();
        const observer = startFeedlyEntryObserver(document.body, { onEntry, onU100Entry });
        const entry = document.createElement('article');
        entry.className = 'entry';

        document.body.appendChild(entry);

        await vi.waitFor(() => expect(onEntry).toHaveBeenCalledWith(entry));
        expect(onU100Entry).not.toHaveBeenCalled();
        observer.disconnect();
    });
});
