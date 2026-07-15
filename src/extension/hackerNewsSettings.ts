import {
    defaultOptions,
    getSynced,
    mergeExtensionOptions,
    setSynced,
    type ExtensionOptions,
} from './common';

export type HackerNewsSettings = ExtensionOptions['hn'];

const loadOptions = async (): Promise<ExtensionOptions> => {
    const savedOptions = await getSynced<unknown>('options', defaultOptions);
    return mergeExtensionOptions(savedOptions);
};

export const loadHackerNewsSettings = async (): Promise<HackerNewsSettings> => {
    const options = await loadOptions();
    return options.hn;
};

export const saveHackerNewsSettings = async (
    settings: HackerNewsSettings,
): Promise<ExtensionOptions> => {
    const nextOptions: ExtensionOptions = { hn: settings };
    await setSynced('options', nextOptions);
    return nextOptions;
};
