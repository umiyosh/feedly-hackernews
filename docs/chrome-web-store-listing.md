# Chrome Web Store listing

This document is the source of truth for the initial English Chrome Web Store listing.

## Product details

- Name: `Feedly Hacker News`
- Summary: `See Hacker News activity and discussions alongside articles in Feedly.`
- Category: `Workflow & Planning`
- Language: `English`
- Homepage: <https://github.com/umiyosh/feedly-hackernews>
- Support: <https://github.com/umiyosh/feedly-hackernews/issues>
- Privacy policy: <https://github.com/umiyosh/feedly-hackernews/blob/master/PRIVACY.md>

## Detailed description

> See Hacker News scores and discussions directly in Feedly.
>
> Feedly Hacker News adds a compact score badge next to Feedly articles that have matching Hacker News stories. It helps you identify active discussions without leaving your feed reader.
>
> Features:
> - Shows the highest matching Hacker News score for each article.
> - Supports Feedly's Title-Only, Magazine, Cards, and Article views.
> - Opens the relevant Hacker News discussion when you select a badge.
> - Offers optional score-based emphasis so highly rated stories stand out.
> - Syncs display preferences through Chrome Sync.
>
> How it works and privacy:
> When you view Feedly, the extension reads the article URLs displayed on the page and sends those URLs over HTTPS to the public Algolia Hacker News Search API solely to find matching Hacker News stories. Results are cached temporarily in Chrome session storage. The extension does not operate a developer server and does not use analytics, advertising, or tracking.
>
> Feedly Hacker News is an independent project and is not provided, endorsed, or guaranteed by Feedly, Hacker News, Y Combinator, or Algolia.

## Graphic assets

- Store icon: `src/icons/icon128.png` (128x128)
- Screenshot: `docs/assets/store/screenshot-feedly-hn-scores.png` (1280x800)

The screenshot shows the extension's actual score badges in Feedly and contains no account identifiers or private data.

## Reviewer test instructions

1. Install the extension and sign in to Feedly.
2. Open a collection or subscription that includes public technology articles, for example a feed containing GitHub projects.
3. Wait briefly for Hacker News lookups to complete.
4. Confirm that matching articles show an `HN <score> pts` badge and articles without a positive match show no badge.
5. Select a badge and confirm that the corresponding Hacker News discussion opens.
6. Open the extension settings, disable **Hacker News badge**, reload Feedly, and confirm that badges are hidden.
7. Re-enable badges, toggle **Score-based emphasis**, reload Feedly, and confirm that badge emphasis changes.

Hacker News scores and matches are public, live API data and can change between review sessions. The extension does not require separate credentials beyond the reviewer's own Feedly access.

## Initial distribution

Submit the first release as `Unlisted`. Share the resulting URL only with limited testers, then move to public distribution after live-user verification.
