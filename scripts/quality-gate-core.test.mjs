import test from 'node:test';
import assert from 'node:assert/strict';
import {
    REFUSE_WORSENED_BASELINE_MESSAGE,
    buildBaselineDocument,
    buildSummary,
    canUpdateBaseline,
    compareIssues,
    flattenKnipReport,
    normalizeIssue,
} from './quality-gate-core.mjs';

test('new violation is rejected by the baseline comparison', () => {
    const comparison = compareIssues({
        baselineIssues: [],
        currentIssues: [fileLinesIssue(700, 1)],
    });

    assert.equal(comparison.newIssues.length, 1);
    assert.equal(comparison.resolvedIssues.length, 0);
});

test('resolved violation remains a repayment signal', () => {
    const comparison = compareIssues({
        baselineIssues: [fileLinesIssue(700, 1)],
        currentIssues: [],
    });

    assert.equal(comparison.resolvedIssues.length, 1);
});

test('named function is compared by stable key when its line moves', () => {
    const baseline = normalizeIssue(functionLinesIssue(130, 10));
    const current = normalizeIssue(functionLinesIssue(130, 20));
    const comparison = compareIssues({ baselineIssues: [baseline], currentIssues: [current] });

    assert.equal(
        current.stableKey,
        'eslint|max-lines-per-function|src/js/content.js|function:handleEntry',
    );
    assert.equal(comparison.newIssues.length, 0);
    assert.equal(comparison.resolvedIssues.length, 0);
});

test('worsened metric cannot be hidden by updating the baseline', () => {
    const comparison = compareIssues({
        baselineIssues: [fileLinesIssue(700, 1)],
        currentIssues: [fileLinesIssue(720, 1)],
    });

    assert.equal(comparison.worsenedIssues.length, 1);
    assert.equal(comparison.worsenedIssues[0].delta, 20);
    assert.deepEqual(canUpdateBaseline(comparison, true), {
        allowed: false,
        reason: REFUSE_WORSENED_BASELINE_MESSAGE,
    });
});

test('baseline document and summary expose the ratchet policy', () => {
    const baseline = buildBaselineDocument({ issues: [fileLinesIssue(700, 1)] });
    const comparison = compareIssues({
        baselineIssues: baseline.issues,
        currentIssues: [fileLinesIssue(720, 1)],
    });
    const summary = buildSummary(comparison);

    assert.equal(baseline.version, 1);
    assert.match(baseline.policy, /prevent increases/);
    assert.match(summary, /worsened/);
    assert.match(summary, /src\/js\/content\.js/);
});

test('knip JSON reporter output is flattened into stable issues', () => {
    const issues = flattenKnipReport({
        issues: [
            {
                file: 'src/js/example.js',
                files: [{ name: 'src/js/orphan.js' }],
                exports: [{ name: 'unusedExport', line: 4, col: 8 }],
                dependencies: [],
            },
        ],
    });

    assert.deepEqual(
        issues.map((issue) => [issue.type, issue.file, issue.symbol]),
        [
            ['exports', 'src/js/example.js', 'unusedExport'],
            ['files', 'src/js/orphan.js', 'src/js/orphan.js'],
        ],
    );
});

function fileLinesIssue(value, line) {
    return {
        id: `eslint|max-lines|src/js/content.js|${line}|1`,
        tool: 'eslint',
        category: 'max-lines',
        path: 'src/js/content.js',
        line,
        column: 1,
        detail: `File has too many lines (${value}). Maximum allowed is 500.`,
    };
}

function functionLinesIssue(value, line) {
    return {
        id: `eslint|max-lines-per-function|src/js/content.js|${line}|1`,
        tool: 'eslint',
        category: 'max-lines-per-function',
        path: 'src/js/content.js',
        line,
        column: 1,
        detail: `Function 'handleEntry' has too many lines (${value}). Maximum allowed is 80.`,
    };
}
