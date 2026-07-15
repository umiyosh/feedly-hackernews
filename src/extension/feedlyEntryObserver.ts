interface FeedlyEntryHandlers {
    onEntry: (entry: Element) => void;
    onU100Entry: (entry: Element) => void;
}

const processFeedlyEntries = (
    root: Element,
    { onEntry, onU100Entry }: FeedlyEntryHandlers,
): void => {
    if (root.classList.contains('entry')) {
        onEntry(root);
        return;
    }
    if (root.classList.contains('u100Entry')) {
        onU100Entry(root);
        return;
    }

    root.querySelectorAll('.entry').forEach((entry) => onEntry(entry));
    root.querySelectorAll('.u100Entry').forEach((entry) => onU100Entry(entry));
};

export const startFeedlyEntryObserver = (
    root: Element,
    handlers: FeedlyEntryHandlers,
): MutationObserver => {
    const observer = new MutationObserver((mutationList) => {
        for (const mutation of mutationList) {
            if (mutation.target instanceof Element) {
                processFeedlyEntries(mutation.target, handlers);
            }
        }
    });

    observer.observe(root, { childList: true, subtree: true });
    processFeedlyEntries(root, handlers);
    return observer;
};
