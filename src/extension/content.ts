import {
    defaultOptions,
    getSynced,
    mergeExtensionOptions,
    type ExtensionOptions,
    type ViewKey,
} from './common';
import { requestHnSummaries, buildHnSearchUrl } from './HackerNewsApi';
import { buildContentStyles } from './contentStyles';
import { getEntryUrl, getEntryViewKey, getViewContainer } from './feedlyDom';
import { startFeedlyEntryObserver } from './feedlyEntryObserver';
import { buildHnBadgePresentation, hasPositiveHnScore } from './hnBadgePresentation';
import { isEntryLocked, processEntryRender, shouldSkipEntryRender } from './entryLifecycle';
import { createHnSummaryClient } from './hnSummaryClient';
import { messageKeys, translate } from './i18n';
import type { HnSummary } from './messages';

const HN_BADGE_CLASS = 'fh-hn-badge';
const HN_BADGE_LINK_CLASS = 'fh-hn-badge__link';
const HN_BADGE_TEXT_CLASS = 'fh-hn-badge__text';
const HN_BADGE_ICON_CLASS = 'fh-hn-badge__icon';
let extensionOptions: ExtensionOptions = defaultOptions;

const loadOptions = async (): Promise<ExtensionOptions> => {
    const savedOptions = await getSynced<unknown>('options', defaultOptions);
    extensionOptions = mergeExtensionOptions(savedOptions);
    return extensionOptions;
};

const insertStyle = (): void => {
    const style = document.createElement('style');
    style.innerHTML = buildContentStyles();
    document.head.appendChild(style);
};

const shouldRenderHn = (): boolean => Boolean(extensionOptions.hn.enabled);
const hnSummaryClient = createHnSummaryClient({
    requestSummaries: requestHnSummaries,
    enabled: shouldRenderHn,
});

const createHnBadgeElement = (): HTMLSpanElement => {
    const badge = document.createElement('span');
    badge.classList.add(HN_BADGE_CLASS, `${HN_BADGE_CLASS}--loading`);
    const link = document.createElement('a');
    link.classList.add(HN_BADGE_LINK_CLASS);
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
    link.addEventListener('click', (event) => event.stopPropagation());
    const icon = document.createElement('span');
    icon.classList.add(HN_BADGE_ICON_CLASS);
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = 'HN';
    const text = document.createElement('span');
    text.classList.add(HN_BADGE_TEXT_CLASS);
    text.textContent = translate(messageKeys.loadingBadgeLabel);
    link.appendChild(icon);
    link.appendChild(text);
    badge.appendChild(link);
    return badge;
};

const updateHnBadgeElement = (badge: HTMLElement, summary: HnSummary, url: string): void => {
    const link = badge.querySelector<HTMLAnchorElement>(`.${HN_BADGE_LINK_CLASS}`);
    const text = badge.querySelector<HTMLElement>(`.${HN_BADGE_TEXT_CLASS}`);
    if (!link || !text) {
        return;
    }
    badge.classList.remove(`${HN_BADGE_CLASS}--loading`);
    badge.classList.remove(`${HN_BADGE_CLASS}--disabled`);
    const href = summary.topStoryUrl || buildHnSearchUrl(url);
    link.href = href;
    const presentation = buildHnBadgePresentation(summary, extensionOptions.hn.scoreTonesEnabled);
    badge.classList.add(`${HN_BADGE_CLASS}--${presentation.tone}`);
    text.textContent = presentation.text;
    link.title = presentation.title;
    link.setAttribute('aria-label', presentation.title);
};

const loadHnSummaryForBadge = (badge: HTMLElement, url: string): void => {
    if (!shouldRenderHn()) {
        return;
    }
    badge.dataset.fhHnLoaded = 'pending';
    void hnSummaryClient.get(url).then((summary) => {
        if (!badge.isConnected) {
            return;
        }
        if (!summary || !hasPositiveHnScore(summary)) {
            badge.remove();
            return;
        }
        updateHnBadgeElement(badge, summary, url);
        badge.dataset.fhHnLoaded = 'true';
    });
};

const insertHnBadge = (container: HTMLElement | null, url: string): void => {
    if (!shouldRenderHn() || !container || !url) {
        return;
    }
    let badge = container.querySelector<HTMLElement>(`.${HN_BADGE_CLASS}`);
    if (!badge) {
        badge = createHnBadgeElement();
        if (container.firstChild) {
            container.insertBefore(badge, container.firstChild);
        } else {
            container.appendChild(badge);
        }
    }
    if (badge.dataset.fhHnLoaded !== 'true') {
        loadHnSummaryForBadge(badge, url);
    }
};

const renderEntry = (entry: Element, url: string, viewKey: ViewKey): void => {
    const container = getViewContainer(entry, viewKey);
    if (!container) {
        return;
    }
    insertHnBadge(container, url);
};

const handleEntry = async (entry: Element): Promise<void> => {
    if (isEntryLocked(entry)) {
        return;
    }
    const url = getEntryUrl(entry);
    if (!url) {
        return;
    }
    const viewKey = getEntryViewKey(entry);
    if (shouldSkipEntryRender(entry, url, shouldRenderHn())) {
        return;
    }
    await processEntryRender({
        entry,
        url,
        render: () => renderEntry(entry, url, viewKey),
    });
};

const handleU100Entry = async (entry: Element): Promise<void> => {
    if (isEntryLocked(entry)) {
        return;
    }
    const url = getEntryUrl(entry, true);
    const viewKey = 'article';
    if (!url) {
        return;
    }
    if (shouldSkipEntryRender(entry, url, shouldRenderHn())) {
        return;
    }
    await processEntryRender({
        entry,
        url,
        render: () => renderEntry(entry, url, viewKey),
    });
};

const watchDomChange = (): void => {
    startFeedlyEntryObserver(document.body, {
        onEntry: (entry) => void handleEntry(entry),
        onU100Entry: (entry) => void handleU100Entry(entry),
    });
};

const init = async (): Promise<void> => {
    await loadOptions();
    insertStyle();
    watchDomChange();
};

void init();
