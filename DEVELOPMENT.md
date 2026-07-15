# Development guide

This guide covers local setup, development, verification, and packaging for Feedly Hacker News.

## Prerequisites

- Node.js 22.13 or later
- pnpm 11.10.0
- Make
- Google Chrome for manual extension verification

The required pnpm version is pinned in `package.json`.

## Install dependencies

Install the exact dependency versions recorded in `pnpm-lock.yaml`:

```bash
pnpm install --frozen-lockfile
```

You can also use `make install`. Run `make help` to see all available development and quality targets.

## Build and develop

Create a production build in `build/`:

```bash
make build
```

For development with webpack watching for changes:

```bash
pnpm run watch
```

To load the extension locally:

1. Open `chrome://extensions/`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose the generated `build/` directory.
5. Open a Feedly collection or subscription and verify the affected layouts.

Reload the extension and the Feedly tab after rebuilding.

## Quality checks

Run the complete local quality gate used by CI:

```bash
make check
```

It runs ESLint, Prettier checking, TypeScript type checking, quality-baseline tests, knip validation, and Vitest coverage. Individual checks are available as Make targets and are listed by `make help`.

Before opening a pull request, run:

```bash
make check
make build
```

Then load the unpacked extension in Chrome and verify the behavior affected by the change.

## Create distribution artifacts

Build the Chrome Web Store package:

```bash
make package
```

`make dist` is kept as an equivalent lower-level target.

This creates:

- `dist/unpacked/`: an unpacked Chrome extension.
- `dist/feedly-hackernews_<version>.zip`: the Chrome Web Store upload archive.

Before uploading, confirm that `manifest.json` is at the ZIP root and that
`dist/unpacked/` can be loaded from `chrome://extensions/`.

## Localization

English is the default locale. User-facing strings live in `src/_locales/en/messages.json` and are accessed from TypeScript through the typed helper in `src/extension/i18n.ts`.

To add a language:

1. Add `src/_locales/<locale>/messages.json` with the same message keys as the English catalog.
2. Translate each message while preserving named placeholders.
3. Build the extension and verify it after changing Chrome's preferred language.

Manifest strings use Chrome's `__MSG_<key>__` placeholders. Options-page strings use `chrome.i18n.getMessage` through the shared helper, keeping the Chrome translation catalog as the single source of truth.

## Project structure

- `src/_locales/`: Chrome localization catalogs.
- `src/extension/background.ts`: Chrome messaging and Hacker News requests.
- `src/extension/content.ts`: Feedly DOM observation and badge rendering.
- `src/extension/options.tsx`: Settings-page entry point.
- `tests/`: Vitest regression tests.
- `bin/`: Build and distribution scripts.

The TypeScript source directory is named for its extension-domain responsibility rather than
its implementation language. Webpack still emits compiled JavaScript to `build/js/`, matching
the stable runtime paths referenced by `manifest.json` and `options.html`.
