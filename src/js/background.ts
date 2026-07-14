import { getSynced, setSynced, needsToNotify } from './common';
import { fetchHnSummary } from './HackerNewsApi';
import { createBackgroundHandlers } from './backgroundHandlers';
import {
    HN_SUMMARY_ACTION,
    isHnSummariesPayload,
    isHnSummary,
    isRecord,
    type HnSummary,
} from './messages';
import { createSessionCache, type SessionStorageArea } from './sessionCache';

const FIFTEEN_MINUTES = 15 * 60 * 1_000;
const sessionStorage: SessionStorageArea = {
    get: async (keys) => {
        const values: unknown = await chrome.storage.session.get(keys);
        return isRecord(values) ? values : {};
    },
    set: (items) => chrome.storage.session.set(items),
    remove: (keys) => chrome.storage.session.remove(keys),
};

const hnCache = createSessionCache<HnSummary>({
    storage: sessionStorage,
    namespace: 'hn',
    ttlMs: FIFTEEN_MINUTES,
    isValue: isHnSummary,
});
const { getHnSummaries } = createBackgroundHandlers({ fetchHnSummary, hnCache });

// handle messages
chrome.runtime.onMessage.addListener((message: unknown, _sender, callback) => {
    if (!isRecord(message) || typeof message.action !== 'string') {
        return true;
    }
    const { action, payload } = message;
    switch (action) {
        case HN_SUMMARY_ACTION:
            if (!isHnSummariesPayload(payload)) {
                callback({ summaries: {} });
                break;
            }
            getHnSummaries(payload)
                .then(callback)
                .catch((error) => {
                    console.warn('[Feedly Hacker News] Failed to handle HN request', error);
                    callback({ summaries: {} });
                });
            break;
    }
    return true;
});

// extension icon clicked
chrome.action.onClicked.addListener(() => {
    void chrome.runtime.openOptionsPage();
});

const init = async () => {
    const currentVersion = chrome.runtime.getManifest().version;
    const seenVersion = await getSynced('seenVersion', '');
    if (needsToNotify(seenVersion, currentVersion)) {
        void setSynced('seenVersion', currentVersion);
        void chrome.runtime.openOptionsPage();
    }
    // chrome.management.get(chrome.runtime.id, ({ installType }) => {
    //     if (installType === 'development') {
    //         chrome.runtime.openOptionsPage();
    //     }
    // });
};
void init();
