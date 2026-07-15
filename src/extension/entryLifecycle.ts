const ENTRY_PROCESSED_ATTR = 'data-fh-entry-processed';
const ENTRY_URL_ATTR = 'data-fh-entry-url';

export const isEntryLocked = (entry: Element | null | undefined): boolean =>
    entry?.getAttribute(ENTRY_PROCESSED_ATTR) === 'processing';

export const shouldSkipEntryRender = (
    entry: Element,
    url: string,
    hnRequired: boolean,
): boolean => {
    const prevUrl = entry.getAttribute(ENTRY_URL_ATTR);
    const hnReady = !hnRequired || Boolean(entry.querySelector('.fh-hn-badge'));
    return prevUrl === url && hnReady;
};

interface ProcessEntryRenderOptions {
    entry: Element;
    url: string;
    render: () => void | Promise<void>;
}

export const processEntryRender = async ({
    entry,
    url,
    render,
}: ProcessEntryRenderOptions): Promise<boolean> => {
    if (isEntryLocked(entry)) {
        return false;
    }
    entry.setAttribute(ENTRY_URL_ATTR, url);
    entry.setAttribute(ENTRY_PROCESSED_ATTR, 'processing');
    try {
        await render();
        return true;
    } catch (error) {
        console.warn(`[Feedly Hacker News] Failed to render entry for ${url}`, error);
        return false;
    } finally {
        entry.removeAttribute(ENTRY_PROCESSED_ATTR);
    }
};
