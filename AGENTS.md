# Repository Guidelines

## Project Structure & Module Organization
Browser-extension sources live in `src/`, with manifests, HTML stubs, and icons alongside TypeScript application code in `src/extension`. The React-based options UI sits under `src/extension/components`, while entry points `background.ts`, `content.ts`, and `options.tsx` handle Chrome APIs. Shared modules (e.g., `common.ts`, `backgroundHandlers.ts`, `contentStyles.ts`, `feedlyDom.ts`) export ES modules, so prefer importing from these before adding new helpers. Built bundles land in `build/`; packaged ZIP files land in `dist/`. Support scripts live in `bin/` and are invoked by package scripts.

## Build, Test, and Development Commands
- `pnpm run build`: Executes `bin/build.mjs` to refresh metadata, then runs `webpack` for a production bundle inside `dist/`.
- `pnpm run watch`: Same as build but keeps webpack in watch mode for rapid iteration during UI tweaks.
- `pnpm run dist`: Runs a clean build and then `bin/dist.mjs` to assemble the Chrome Web Store package inside `webstore/`.
- `make check`: Runs lint, formatting, static checks, quality-baseline validation, and coverage.
Use Node 22.13+ to match pnpm and the quality tooling, and always inspect build output for warnings before sharing artifacts.

## Coding Style & Naming Conventions
Code uses strict TypeScript, 4-space indentation, ES module syntax, and camelCase for functions/variables. Avoid `any`; narrow external values from `unknown`. React components and styled-components should stay in PascalCase, colocated in `src/extension/components`. Prefer descriptive constants (e.g., `ONE_HOUR`) and keep side effects near Chrome API hooks. Styling snippets injected into Feedly should be created via template literals, using helper utilities like `getBadgeStyle` to avoid duplication.

## Testing Guidelines
Vitest regression tests live under `tests/` and mirror the tested module area. `pnpm run test:coverage` and `pnpm run typecheck` enforce per-file coverage and static checks on extracted logic modules; browser entrypoints remain covered by lint, production build, and manual Chrome verification. `quality-baseline.json` records existing ESLint warnings and knip findings as repayment targets: `pnpm run quality:check` rejects new, resolved-but-unrecorded, or worsened findings, while `pnpm run quality:update-baseline` only accepts improvements. Before opening a PR, run `make check` and `pnpm run build`, then load the unpacked extension via `chrome://extensions` and confirm badge rendering in the affected Feedly layouts.

## Commit & Pull Request Guidelines
Adopt Conventional Commits (e.g., `feat(badge): improve card badge contrast`) and keep titles under 72 characters. Each commit should scope to one behavior change, referencing issue IDs when available. Pull requests must include: purpose summary, testing notes (commands + results), screenshots/GIFs for UI-visible changes, and any follow-up tasks. Request a review before merging, and wait for CI or manual verification to finish even if the change seems small.
