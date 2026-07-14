# Chrome Web Store privacy practices

This document is the source of truth for the initial Privacy practices submission. Keep it consistent with [`PRIVACY.md`](../PRIVACY.md).

## Single purpose

> Display public Hacker News scores and discussion links next to articles on supported Feedly pages.

## Permission justifications

### `storage`

> Required to save the user's badge display preferences with Chrome Sync and to cache Hacker News lookup results temporarily in Chrome session storage. The cache does not persist across browser sessions.

### `https://hn.algolia.com/*`

> Required to send article URLs shown in Feedly to the public Algolia Hacker News Search API over HTTPS and retrieve matching public Hacker News scores and discussion identifiers.

### `https://feedly.com/i/*`

> Required to run the content script only on Feedly application pages, identify displayed article links, and place Hacker News score badges next to those articles.

## Remote code

Select **No, I am not using remote code**.

> The extension does not load or execute JavaScript, WebAssembly, or other executable code from remote URLs. It only sends HTTPS requests to a public API to retrieve data displayed by the extension.

## Data disclosure

The extension handles the following data for its single purpose:

- **Web browsing activity:** article URLs displayed on supported Feedly pages are sent to Algolia Hacker News Search.
- **Website content:** the extension reads the minimum Feedly DOM structure needed to identify article links and place badges. Page content is not sent to the developer.

Do not select personally identifiable information, health information, financial and payment information, authentication information, personal communications, location, or user-generated content.

## Data use and sharing

- Use is limited to app functionality.
- Article URLs are transferred only to the Algolia Hacker News Search API to retrieve public Hacker News data.
- The developer does not operate a server for the extension and does not receive or retain the URLs.
- Data is not sold or used for advertising, analytics, profiling, credit-worthiness, or unrelated purposes.

## Certifications

Confirm that:

- Data is not sold to third parties outside approved use cases.
- Data is not used or transferred for purposes unrelated to the extension's single purpose.
- Data is not used or transferred to determine credit-worthiness or for lending purposes.
- The extension's handling of website content and browsing activity complies with the Chrome Web Store User Data Policy, including the Limited Use requirements.
