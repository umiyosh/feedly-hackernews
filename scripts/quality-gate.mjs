#!/usr/bin/env node

import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import {
    buildBaselineDocument,
    buildSummary,
    canUpdateBaseline,
    compareIssues,
    comparisonHasChanges,
    flattenKnipReport,
    issueId,
    normalizeIssues,
} from './quality-gate-core.mjs';

const repoRoot = process.cwd();
const baselinePath = resolve(repoRoot, 'quality-baseline.json');
const updateBaseline = process.argv.includes('--update-baseline');

function run(command, args) {
    const result = spawnSync(command, args, {
        cwd: repoRoot,
        encoding: 'utf8',
        maxBuffer: 200 * 1024 * 1024,
        shell: false,
    });
    return {
        status: result.status ?? 1,
        stdout: result.stdout ?? '',
        stderr: result.stderr ?? '',
    };
}

function normalizePath(path) {
    return relative(repoRoot, resolve(repoRoot, path)).replaceAll('\\', '/');
}

function collectEslintIssues() {
    const result = run('pnpm', [
        'exec',
        'eslint',
        'src',
        'bin',
        'scripts',
        'webpack.config.js',
        'vitest.config.mjs',
        'eslint.config.mjs',
        '--format',
        'json',
    ]);
    if (![0, 1].includes(result.status)) {
        throw new Error(`ESLint failed:\n${result.stdout}\n${result.stderr}`);
    }

    const reports = JSON.parse(result.stdout);
    const errors = reports.flatMap((report) =>
        (report.messages ?? []).filter((message) => message.severity === 2),
    );
    if (errors.length > 0) {
        throw new Error('ESLint errors must be fixed before evaluating the quality baseline.');
    }

    return reports.flatMap((report) => {
        const filePath = normalizePath(report.filePath);
        return (report.messages ?? [])
            .filter((message) => message.severity === 1)
            .map((message) => ({
                id: issueId([
                    'eslint',
                    message.ruleId ?? 'unknown',
                    filePath,
                    message.line,
                    message.column,
                ]),
                tool: 'eslint',
                category: message.ruleId ?? 'unknown',
                path: filePath,
                line: message.line,
                column: message.column,
                detail: message.message,
            }));
    });
}

function collectKnipIssues() {
    const result = run('pnpm', ['exec', 'knip', '--reporter', 'json', '--no-exit-code']);
    if (result.status !== 0) {
        throw new Error(`Knip failed:\n${result.stdout}\n${result.stderr}`);
    }
    const report = JSON.parse(result.stdout || '{"issues":[]}');
    return flattenKnipReport(report).map((issue, index) => {
        const path = issue.file ? normalizePath(issue.file) : '';
        return {
            id: issueId(['knip', issue.type, path, issue.symbol || index]),
            tool: 'knip',
            category: issue.type,
            path,
            line: issue.line ?? null,
            column: issue.column ?? null,
            detail: issue.symbol || JSON.stringify(issue),
        };
    });
}

function collectCurrentIssues() {
    return normalizeIssues([...collectEslintIssues(), ...collectKnipIssues()]);
}

function loadBaseline() {
    if (!existsSync(baselinePath)) {
        throw new Error(
            'quality-baseline.json is missing. Run `pnpm run quality:update-baseline` first.',
        );
    }
    return JSON.parse(readFileSync(baselinePath, 'utf8'));
}

function writeSummary(summary) {
    process.stdout.write(summary);
    if (process.env.GITHUB_STEP_SUMMARY) {
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
    }
}

function writeBaseline(issues) {
    const baseline = buildBaselineDocument({ issues });
    writeFileSync(baselinePath, `${JSON.stringify(baseline, null, 4)}\n`);
}

const currentIssues = collectCurrentIssues();

if (updateBaseline) {
    if (!existsSync(baselinePath)) {
        writeBaseline(currentIssues);
        writeSummary(buildSummary(compareIssues({ currentIssues, baselineIssues: currentIssues })));
        process.exit(0);
    }

    const comparison = compareIssues({
        currentIssues,
        baselineIssues: loadBaseline().issues ?? [],
    });
    writeSummary(buildSummary(comparison));
    const decision = canUpdateBaseline(comparison, true);
    if (!decision.allowed) {
        process.stderr.write(`${decision.reason}\n`);
        process.exit(1);
    }
    writeBaseline(currentIssues);
    process.exit(0);
}

const comparison = compareIssues({
    currentIssues,
    baselineIssues: loadBaseline().issues ?? [],
});
writeSummary(buildSummary(comparison));
if (comparisonHasChanges(comparison)) {
    process.exit(1);
}
