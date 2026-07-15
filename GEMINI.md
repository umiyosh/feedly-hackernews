# Project Overview

Feedly Hacker News is a Manifest V3 Chrome extension that displays Hacker News activity for articles in Feedly.

The extension is written in strict TypeScript. Webpack bundles the content script, background service worker, and React options page.

## Key Components

- `src/extension/content.ts`: Observes Feedly entries and renders Hacker News badges.
- `src/extension/background.ts`: Handles Hacker News requests and session caching.
- `src/extension/options.tsx`: Renders the React settings page.
- `src/extension/HackerNewsApi.ts`: Queries the Algolia Hacker News Search API.

## Development

```bash
pnpm install --frozen-lockfile
pnpm run build
make check
```

Load the generated `build/` directory from `chrome://extensions` with Developer mode enabled. Use `pnpm run watch` while developing and `pnpm run dist` to create the distributable archive.
