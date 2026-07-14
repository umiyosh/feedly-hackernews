import path from 'path';
import { promises as fs } from 'fs';
import { parseJsonFile, exitWithError } from './common.mjs';

(async () => {
    // validation
    const srcManifestJson = await parseJsonFile(path.resolve('./src/manifest.json'));
    const packageJson = await parseJsonFile(path.resolve('./package.json'));
    const version = packageJson?.version;
    if (!version) {
        exitWithError(`package.json does't have version`);
    }
    const destManifest = { ...srcManifestJson, version };
    const destManifestJson = JSON.stringify(destManifest, null, 4);

    // clean up
    await fs.rm('./build', { recursive: true, force: true });
    await fs.mkdir('./build', { recursive: true });

    // manifest.json
    await fs.writeFile(path.resolve('./build/manifest.json'), destManifestJson);

    // copy files
    const files = ['options.html'];
    await Promise.all(
        files.map(async (file) => {
            const srcPath = path.resolve('./src/', file);
            const destPath = path.resolve('./build/', file);
            await fs.copyFile(srcPath, destPath);
        }),
    );
    await fs.cp('./src/_locales', './build/_locales', { recursive: true });

    const iconPaths = new Set([
        ...Object.values(srcManifestJson.icons ?? {}),
        ...Object.values(srcManifestJson.action?.default_icon ?? {}),
    ]);
    await Promise.all(
        [...iconPaths].map(async (iconPath) => {
            const srcPath = path.resolve('./src', iconPath);
            const destPath = path.resolve('./build', iconPath);
            await fs.mkdir(path.dirname(destPath), { recursive: true });
            await fs.copyFile(srcPath, destPath);
        }),
    );
})();
