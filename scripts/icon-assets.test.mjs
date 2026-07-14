import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const sourceDirectory = new URL('../src/', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('manifest.json', sourceDirectory), 'utf8'));

test('manifest icons use matching square PNG assets', async () => {
    assert.deepEqual(Object.keys(manifest.icons), ['16', '32', '48', '128']);
    assert.deepEqual(manifest.action.default_icon, manifest.icons);

    await Promise.all(
        Object.entries(manifest.icons).map(async ([declaredSize, relativePath]) => {
            const png = await readFile(new URL(relativePath, sourceDirectory));
            const expectedSize = Number(declaredSize);

            assert.equal(png.subarray(1, 4).toString('ascii'), 'PNG');
            assert.equal(png.readUInt32BE(16), expectedSize);
            assert.equal(png.readUInt32BE(20), expectedSize);
        }),
    );
});
