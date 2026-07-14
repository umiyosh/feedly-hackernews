import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

interface ExtensionManifest {
    content_scripts?: Array<{
        matches?: string[];
    }>;
}

const manifest = JSON.parse(
    readFileSync(path.resolve('src/manifest.json'), 'utf8'),
) as ExtensionManifest;

describe('content script URL coverage', () => {
    it('starts on Feedly app entrypoints before SPA navigation', () => {
        const matches = manifest.content_scripts?.flatMap((script) => script.matches ?? []) ?? [];

        expect(matches).toContain('https://feedly.com/i/*');
    });
});
