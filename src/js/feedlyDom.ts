import type { ViewKey } from './common';

export const FEEDLY_SELECTORS = {
    entryTitleLink: 'a.EntryTitleLink',
    articleTitleLink: 'a.ArticleTitle, a.Article__title',
    titleOnlyContainer: 'div:has(>p>a)',
    metadata: '.EntryMetadataWrapper',
    magazineMetadata: '.magazine .EntryMetadataWrapper',
    magazineVisual: '.magazine>div:first-child>div:first-child>div:first-child>div:first-child',
    cardsVisual: '.cards div:first-child>div:first-child>div:first-child',
} as const;

export const getEntryViewKey = (entry: Element): ViewKey => {
    if (entry.classList.contains('titleOnly')) {
        return 'titleOnly';
    }
    if (entry.classList.contains('magazine')) {
        return 'magazine';
    }
    if (entry.classList.contains('cards')) {
        return 'cards';
    }
    return 'article';
};

export const getEntryUrl = (entry: Element, article = false): string | null =>
    entry
        .querySelector(
            article ? FEEDLY_SELECTORS.articleTitleLink : FEEDLY_SELECTORS.entryTitleLink,
        )
        ?.getAttribute('href') || null;

const getMagazineContainer = (entry: Element): HTMLElement | null => {
    const metadata = entry.querySelector<HTMLElement>(FEEDLY_SELECTORS.magazineMetadata);
    const visual = entry.querySelector<HTMLElement>(FEEDLY_SELECTORS.magazineVisual);
    return metadata || visual;
};

const getCardsContainer = (entry: Element): HTMLElement | null => {
    const metadata = entry.querySelector<HTMLElement>(FEEDLY_SELECTORS.metadata);
    const visual = entry.querySelector<HTMLElement>(FEEDLY_SELECTORS.cardsVisual);
    return metadata || visual;
};

export const getViewContainer = (entry: Element, viewKey: ViewKey): HTMLElement | null => {
    switch (viewKey) {
        case 'titleOnly':
            return entry.querySelector<HTMLElement>(FEEDLY_SELECTORS.titleOnlyContainer);
        case 'magazine':
            return getMagazineContainer(entry);
        case 'cards':
            return getCardsContainer(entry);
        default:
            return entry.querySelector<HTMLElement>(FEEDLY_SELECTORS.metadata);
    }
};
