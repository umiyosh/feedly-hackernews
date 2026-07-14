import path from 'path';
import fs from 'fs';
import { parseJsonFile, exitWithError } from './common.mjs';
import { execFile } from 'child_process';

(async () => {
    !fs.existsSync('./dist') && fs.mkdirSync('./dist');

    const manifestJson = await parseJsonFile(path.resolve('./build/manifest.json'));
    const packageJson = await parseJsonFile(path.resolve('./package.json'));
    const version = manifestJson.version;
    const name = packageJson?.name;
    if (!name) {
        exitWithError(`package.json doesn't have name`);
    }
    const buildPath = path.resolve('./build');
    const distName = `${name}_${version}`;
    const distPath = path.resolve('./dist/unpacked');
    fs.rmSync(distPath, { recursive: true, force: true });
    fs.mkdirSync(distPath);

    const zipFileName = `${distName}.zip`;
    const zipPath = path.resolve(`./dist/${zipFileName}`);
    fs.rmSync(zipPath, { force: true });
    ['manifest.json', 'options.html'].forEach((file) => {
        const src = path.resolve(buildPath, file);
        const dest = path.resolve(distPath, file);
        fs.copyFileSync(src, dest);
    });
    ['js', '_locales', 'icons'].forEach((dir) => {
        const srcDirPath = path.resolve(buildPath, dir);
        const destDirPath = path.resolve(distPath, dir);
        fs.cpSync(srcDirPath, destDirPath, { recursive: true });
    });

    process.chdir(distPath);
    execFile('zip', ['-r', zipPath, '.'], (err, stdout, stderr) => {
        stdout && console.log(stdout);
        if (err || stderr) {
            err && console.error(err);
            stderr && console.error(stderr);
            process.exit(1);
        }
    });
})();
