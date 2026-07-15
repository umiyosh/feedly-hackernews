const compactStyles = (styles: string): string =>
    styles
        .split(/\s+/)
        .join(' ')
        .replaceAll(/\s*([{}:;,])\s*/g, '$1')
        .trim();

export const buildContentStyles = (): string =>
    compactStyles(`
        .fh-hn-badge {
            display: inline-flex;
            align-items: center;
            margin-left: 4px;
            font-size: 11px;
            color: #ff7a18;
            font-family: sans-serif;
        }
        .EntryMetadataWrapper .fh-hn-badge { font-size: 13px; }
        .fh-hn-badge__link {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            color: inherit;
            text-decoration: none;
            padding: 0 6px;
            border-radius: 10px;
            border: 1px solid rgba(255,122,24,0.4);
            background-color: rgba(255,122,24,0.08);
        }
        .fh-hn-badge__link:hover {
            color: #d85a00;
            text-decoration: none;
            border-color: rgba(216,90,0,0.6);
            background-color: rgba(255,122,24,0.15);
        }
        .fh-hn-badge__icon { font-weight: bold; letter-spacing: 0.5px; }
        .fh-hn-badge__text { white-space: nowrap; font-variant-numeric: tabular-nums; }
        .fh-hn-badge--loading { display: none; }
        .fh-hn-badge--subtle { opacity: 0.35; }
        .fh-hn-badge--muted { opacity: 0.6; }
        .fh-hn-badge--standard { opacity: 1; }
        .fh-hn-badge--highlight { color: #d85a00; font-weight: 700; }
        .fh-hn-badge--highlight .fh-hn-badge__link {
            border-color: rgba(216, 90, 0, 0.75);
            background-color: rgba(255, 122, 24, 0.18);
        }
        .fh-hn-badge--subtle:hover,
        .fh-hn-badge--muted:hover { opacity: 1; }
        .fh-hn-badge--disabled { opacity: 0.5; pointer-events: none; }
    `);
