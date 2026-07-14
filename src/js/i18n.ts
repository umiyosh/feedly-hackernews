export const messageKeys = {
    extensionName: 'extensionName',
    extensionDescription: 'extensionDescription',
    actionTitle: 'actionTitle',
    optionsPageTitle: 'optionsPageTitle',
    productLabel: 'productLabel',
    pageLead: 'pageLead',
    displaySettings: 'displaySettings',
    hackerNewsTitle: 'hackerNewsTitle',
    hackerNewsDescription: 'hackerNewsDescription',
    badgeName: 'badgeName',
    reloadHint: 'reloadHint',
    toggleAriaLabel: 'toggleAriaLabel',
    scoreTonesName: 'scoreTonesName',
    scoreTonesDescription: 'scoreTonesDescription',
    scoreTonesToggleAriaLabel: 'scoreTonesToggleAriaLabel',
    onLabel: 'onLabel',
    offLabel: 'offLabel',
    loadingStatus: 'loadingStatus',
    savingStatus: 'savingStatus',
    savedStatus: 'savedStatus',
    aboutTitle: 'aboutTitle',
    aboutText: 'aboutText',
    versionLabel: 'versionLabel',
    repositoryLinkLabel: 'repositoryLinkLabel',
    loadingBadgeLabel: 'loadingBadgeLabel',
    scoreLabel: 'scoreLabel',
    badgeTooltip: 'badgeTooltip',
} as const;

export type MessageKey = (typeof messageKeys)[keyof typeof messageKeys];

export const translate = (key: MessageKey, substitutions?: string | string[]): string =>
    chrome.i18n.getMessage(key, substitutions) || key;
