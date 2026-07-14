# Privacy Policy

Last updated: July 15, 2026

Feedly Hacker News is a browser extension that displays public Hacker News scores and discussion links next to articles in Feedly.

## Data the extension handles

When you open a supported Feedly page, the extension reads the article URLs displayed on that page. It sends those URLs over HTTPS to the public [Algolia Hacker News Search API](https://hn.algolia.com/api) to find matching Hacker News stories. This transfer is necessary to provide the extension's single purpose.

The extension also reads the minimum Feedly page structure needed to locate articles and place score badges. It does not read or transmit your Feedly account details, cookies, authentication information, form inputs, personal communications, or article bodies.

## Storage

Hacker News lookup results are cached temporarily in `chrome.storage.session` to avoid repeated API requests. Session data does not persist across browser sessions.

Display preferences are stored in `chrome.storage.sync` so Chrome can preserve them across your signed-in browsers. These preferences contain only whether badges and score-based emphasis are enabled.

## Data sharing and retention

Article URLs are shared only with the Algolia Hacker News Search API to retrieve public Hacker News data. The developer does not operate a server for this extension and does not receive, retain, sell, or use the URLs for analytics, advertising, profiling, credit-worthiness, or unrelated purposes.

The extension does not use analytics, advertising, error-tracking services, or remote executable code.

## Limited Use

The extension's use of website content and browsing activity complies with the Chrome Web Store User Data Policy, including the Limited Use requirements. Data is used only to provide or improve the user-facing feature described above and is transferred only when necessary to provide that feature.

## Changes and contact

Material changes to this policy will be published in this repository. For questions or support, [open an issue](https://github.com/umiyosh/feedly-hackernews/issues).
