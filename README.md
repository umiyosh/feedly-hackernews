# Feedly Hacker News

**See Hacker News activity and discussions alongside articles in Feedly.**

[![CI](https://github.com/umiyosh/feedly-hackernews/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/umiyosh/feedly-hackernews/actions/workflows/ci.yml?query=branch%3Amaster)
[![Chrome Web Store Version](https://img.shields.io/chrome-web-store/v/bpfnhgajcnlaohgbggboklffhfekjffe?label=chrome%20web%20store)](https://chromewebstore.google.com/detail/feedly-hacker-news/bpfnhgajcnlaohgbggboklffhfekjffe)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4.svg)](./src/manifest.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6.svg)](./tsconfig.json)

![Hacker News scores displayed beside matching Feedly articles](./docs/assets/feedly-score-badges.png)

Feedly Hacker News helps you spot articles that are gaining attention on Hacker News without leaving your feed reader. Scores appear beside matching articles, with visual emphasis that makes high-scoring discussions easy to find.

## What it does

- Adds Hacker News badges to Feedly's Title-Only, Magazine, Cards, and Article views.
- Shows the highest Hacker News score for each article.
- Opens the relevant Hacker News discussion when you select a badge.
- Lets you turn badges and score-based emphasis on or off from the extension settings.
- Leaves article titles, content, and existing Feedly interactions unchanged.

## Install

### Chrome Web Store (recommended)

1. Open [Feedly Hacker News in the Chrome Web Store](https://chromewebstore.google.com/detail/feedly-hacker-news/bpfnhgajcnlaohgbggboklffhfekjffe).
2. Select **Add to Chrome**, then confirm **Add extension**.
3. Open or reload [Feedly](https://feedly.com/) to start seeing Hacker News score badges.

### Manual installation

1. Download `feedly-hackernews_<version>.zip` from [GitHub Releases](https://github.com/umiyosh/feedly-hackernews/releases) and extract it.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Select **Load unpacked** and choose the extracted directory containing `manifest.json`.

Chrome cannot load the ZIP file directly; select its extracted directory instead.

## Using the extension

Open a Feedly collection or subscription as usual. When an article has activity on Hacker News, a badge appears beside it with the highest matching score. Select the badge to open the Hacker News discussion.

Select the extension icon in Chrome to open its settings. You can hide Hacker News badges or disable score-based visual emphasis. Reload any open Feedly tabs after changing a setting.

## Privacy and permissions

The extension runs only on Feedly collection and subscription pages. It reads the article URLs displayed there and sends them to the [Algolia Hacker News Search API](https://hn.algolia.com/api) to find matching stories.

Matching results are cached temporarily in Chrome session storage and do not persist across browser sessions. Display preferences are stored with Chrome Sync. The extension does not operate a separate server or collect your Feedly account details or browsing history.

For complete details, see the [Privacy Policy](./PRIVACY.md).

## Support

Found a bug or have a feature request? [Open a GitHub issue](https://github.com/umiyosh/feedly-hackernews/issues).

## Development

Want to build the extension or contribute a change? See the [development guide](./DEVELOPMENT.md).

## Unofficial extension

Feedly Hacker News is an independent project. It is not provided, endorsed, or guaranteed by Feedly, Hacker News, Y Combinator, or Algolia. Product names, logos, and trademarks belong to their respective owners.

## License

[MIT License](./LICENSE)
