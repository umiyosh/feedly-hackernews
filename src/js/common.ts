import type { RuntimeAction, RuntimeFailure, RuntimePayload, RuntimeResponse } from './messages';

export type ViewKey = 'titleOnly' | 'magazine' | 'cards' | 'article';

export interface ExtensionOptions {
    hn: {
        enabled: boolean;
        scoreTonesEnabled: boolean;
    };
}

export const defaultOptions: ExtensionOptions = {
    hn: {
        enabled: true,
        scoreTonesEnabled: true,
    },
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;

export const mergeExtensionOptions = (value: unknown): ExtensionOptions => {
    const saved = isRecord(value) ? value : {};
    const savedHn = isRecord(saved.hn) ? saved.hn : {};

    return {
        hn: {
            enabled:
                typeof savedHn.enabled === 'boolean' ? savedHn.enabled : defaultOptions.hn.enabled,
            scoreTonesEnabled:
                typeof savedHn.scoreTonesEnabled === 'boolean'
                    ? savedHn.scoreTonesEnabled
                    : defaultOptions.hn.scoreTonesEnabled,
        },
    };
};

export const getSynced = <Value>(key: string, defaultValue: Value): Promise<Value> =>
    new Promise((resolve) => {
        chrome.storage.sync.get(key, (values) => {
            const storedValue: unknown = values[key];
            if (!storedValue) {
                resolve(defaultValue);
                return;
            }
            resolve(storedValue as Value);
        });
    });

export const setSynced = <Value>(key: string, value: Value): Promise<Record<string, Value>> =>
    new Promise((resolve) => {
        const item = { [key]: value };
        chrome.storage.sync.set(item, () => {
            resolve(item);
        });
    });

export const sendMessage = <Action extends RuntimeAction>(
    action: Action,
    payload: RuntimePayload<Action>,
): Promise<RuntimeResponse<Action> | RuntimeFailure> =>
    new Promise((resolve) => {
        chrome.runtime.sendMessage(
            chrome.runtime.id,
            { action, payload },
            {},
            (response: unknown) => {
                if (chrome.runtime.lastError) {
                    console.warn(
                        '[Feedly Hacker News] Failed to send runtime message',
                        chrome.runtime.lastError,
                    );
                    resolve({ error: true });
                    return;
                }
                resolve(response as RuntimeResponse<Action>);
            },
        );
    });

export const needsToNotify = (prevVersion: string, currVersion: string): boolean => {
    const [prevMajor, prevMinor] = prevVersion.split('.');
    const [currMajor, currMinor] = currVersion.split('.');
    return prevMajor !== currMajor || prevMinor !== currMinor;
};
