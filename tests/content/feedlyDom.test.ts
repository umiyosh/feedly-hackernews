import { describe, expect, it } from 'vitest';
import {
    FEEDLY_SELECTORS,
    getEntryUrl,
    getEntryViewKey,
    getViewContainer,
} from '../../src/extension/feedlyDom';

describe('Feedly DOM adapters', () => {
    it.each([
        ['titleOnly', 'titleOnly'],
        ['magazine', 'magazine'],
        ['cards', 'cards'],
        ['', 'article'],
    ])('maps the %s class to the %s view key', (className, expected) => {
        const entry = document.createElement('article');
        entry.className = className;

        expect(getEntryViewKey(entry)).toBe(expected);
    });

    it('reads entry URLs through the centralized title selectors', () => {
        const entry = document.createElement('article');
        entry.innerHTML = '<a class="EntryTitleLink" href="https://example.com/post"></a>';

        expect(getEntryUrl(entry)).toBe('https://example.com/post');
        expect(FEEDLY_SELECTORS.entryTitleLink).toBe('a.EntryTitleLink');
    });

    it('reads article URLs and returns null when a title link is missing', () => {
        const entry = document.createElement('article');
        entry.innerHTML = '<a class="Article__title" href="https://example.com/article"></a>';

        expect(getEntryUrl(entry, true)).toBe('https://example.com/article');
        expect(getEntryUrl(document.createElement('article'))).toBeNull();
    });

    it('reads article URLs from the current Feedly ArticleTitle class', () => {
        const entry = document.createElement('article');
        entry.innerHTML = `
            <a class="ArticleTitle ArticleTitle--inlined-article"
               href="https://example.com/current-article"></a>
        `;

        expect(getEntryUrl(entry, true)).toBe('https://example.com/current-article');
    });

    it('prefers magazine metadata for the Hacker News badge', () => {
        const entry = document.createElement('article');
        entry.innerHTML = `
            <div class="magazine">
                <div><div><div><div data-container="visual"></div></div></div></div>
                <div class="EntryMetadataWrapper" data-container="metadata"></div>
                <div><div><a href="https://example.com"></a></div></div>
            </div>
        `;

        expect(getViewContainer(entry, 'magazine')?.dataset.container).toBe('metadata');
    });

    it('resolves article metadata without view-specific DOM chains', () => {
        const entry = document.createElement('article');
        entry.innerHTML = '<div class="EntryMetadataWrapper"></div>';

        expect(getViewContainer(entry, 'article')).toBe(
            entry.querySelector('.EntryMetadataWrapper'),
        );
    });

    it('resolves title-only and card containers through named selectors', () => {
        const title = document.createElement('article');
        title.innerHTML = '<div data-container="title"><p><a></a></p></div>';
        const card = document.createElement('article');
        card.innerHTML = `
            <div class="EntryMetadataWrapper" data-container="metadata"></div>
            <div class="cards"><div><div><div data-container="visual"></div></div></div></div>
        `;

        expect(getViewContainer(title, 'titleOnly')?.dataset.container).toBe('title');
        expect(getViewContainer(card, 'cards')?.dataset.container).toBe('metadata');
        expect(getViewContainer(card, 'cards')?.dataset.container).toBe('metadata');
    });

    it('falls back between missing magazine and card containers', () => {
        const magazine = document.createElement('article');
        magazine.innerHTML = `
            <div class="magazine">
                <div class="EntryMetadataWrapper" data-container="metadata"></div>
            </div>
        `;
        const card = document.createElement('article');
        card.innerHTML = `
            <div class="cards"><div><div><div data-container="visual"></div></div></div></div>
        `;

        expect(getViewContainer(magazine, 'magazine')?.dataset.container).toBe('metadata');
        expect(getViewContainer(card, 'cards')?.dataset.container).toBe('visual');
    });
});
