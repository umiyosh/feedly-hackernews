const QUALITY_BASELINE_VERSION = 1;
const QUALITY_BASELINE_POLICY =
    'Every current quality violation is a repayment target. The baseline exists to prevent increases and track reductions.';
export const REFUSE_WORSENED_BASELINE_MESSAGE =
    'Refusing to update quality baseline because current violations are worse than the baseline.\nFix the regression instead of ratcheting the baseline upward.';

export function issueId(parts) {
    return parts.map((part) => String(part).replaceAll('|', '/')).join('|');
}

export function normalizeIssue(issue) {
    const normalized = {
        ...issue,
        line: issue.line ?? null,
        column: issue.column ?? null,
    };
    normalized.metric = normalized.metric ?? parseMetric(normalized);
    normalized.stableKey = normalized.stableKey ?? buildStableKey(normalized);
    return normalized;
}

export function normalizeIssues(issues) {
    const byKey = new Map();
    for (const issue of issues.map(normalizeIssue)) {
        byKey.set(comparisonKey(issue), issue);
    }
    return [...byKey.values()].sort((left, right) =>
        comparisonKey(left).localeCompare(comparisonKey(right)),
    );
}

export function compareIssues({ currentIssues, baselineIssues }) {
    const current = normalizeIssues(currentIssues);
    const baseline = normalizeIssues(baselineIssues);
    const currentByKey = new Map(current.map((issue) => [comparisonKey(issue), issue]));
    const baselineByKey = new Map(baseline.map((issue) => [comparisonKey(issue), issue]));
    const newIssues = current.filter((issue) => !baselineByKey.has(comparisonKey(issue)));
    const resolvedIssues = baseline.filter((issue) => !currentByKey.has(comparisonKey(issue)));
    const worsenedIssues = [];
    const improvedIssues = [];

    for (const [key, baselineIssue] of baselineByKey) {
        const currentIssue = currentByKey.get(key);
        if (!currentIssue || !isComparableMetric(currentIssue.metric, baselineIssue.metric)) {
            continue;
        }
        const delta = currentIssue.metric.value - baselineIssue.metric.value;
        if (delta > 0) {
            worsenedIssues.push({ baseline: baselineIssue, current: currentIssue, delta });
        } else if (delta < 0) {
            improvedIssues.push({ baseline: baselineIssue, current: currentIssue, delta });
        }
    }

    return {
        currentIssues: current,
        baselineIssues: baseline,
        newIssues,
        resolvedIssues,
        worsenedIssues,
        improvedIssues,
    };
}

export function canUpdateBaseline(comparison, hasExistingBaseline = true) {
    if (!hasExistingBaseline) {
        return { allowed: true, reason: 'initial baseline' };
    }
    if (comparison.newIssues.length > 0 || comparison.worsenedIssues.length > 0) {
        return { allowed: false, reason: REFUSE_WORSENED_BASELINE_MESSAGE };
    }
    return { allowed: true, reason: 'baseline does not move upward' };
}

export function buildBaselineDocument({ issues }) {
    return {
        version: QUALITY_BASELINE_VERSION,
        policy: QUALITY_BASELINE_POLICY,
        issues: normalizeIssues(issues),
    };
}

export function comparisonHasChanges(comparison) {
    return (
        comparison.newIssues.length > 0 ||
        comparison.resolvedIssues.length > 0 ||
        comparison.worsenedIssues.length > 0 ||
        comparison.improvedIssues.length > 0
    );
}

export function flattenKnipReport(report) {
    const issues = [];
    for (const group of report.issues ?? []) {
        for (const [type, entries] of Object.entries(group)) {
            if (type === 'file' || !Array.isArray(entries)) {
                continue;
            }
            for (const entry of entries) {
                const detail = typeof entry === 'string' ? { name: entry } : entry;
                const symbol =
                    detail.name ?? detail.symbol ?? detail.member ?? JSON.stringify(detail);
                issues.push({
                    type,
                    file: type === 'files' ? detail.name : group.file,
                    symbol,
                    line: detail.line ?? null,
                    column: detail.col ?? null,
                });
            }
        }
    }
    return issues.sort((left, right) =>
        `${left.type}|${left.file}|${left.symbol}`.localeCompare(
            `${right.type}|${right.file}|${right.symbol}`,
        ),
    );
}

export function buildSummary(comparison) {
    const lines = [
        '## Quality Baseline',
        '',
        '| tool | current | baseline | new | resolved | worsened | improved |',
        '|---|---:|---:|---:|---:|---:|---:|',
    ];
    const tools = [
        ...new Set(
            [...comparison.currentIssues, ...comparison.baselineIssues].map((issue) => issue.tool),
        ),
    ].sort();

    for (const tool of tools) {
        lines.push(
            `| ${tool} | ${countTool(comparison.currentIssues, tool)} | ${countTool(comparison.baselineIssues, tool)} | ${countTool(comparison.newIssues, tool)} | ${countTool(comparison.resolvedIssues, tool)} | ${countComparisonTool(comparison.worsenedIssues, tool)} | ${countComparisonTool(comparison.improvedIssues, tool)} |`,
        );
    }

    appendIssues(lines, 'New violations', comparison.newIssues);
    appendIssues(lines, 'Resolved baseline entries', comparison.resolvedIssues);
    appendComparisons(lines, 'Worsened baseline entries', comparison.worsenedIssues);
    appendComparisons(lines, 'Improved baseline entries', comparison.improvedIssues);
    lines.push('', 'Baseline entries are repayment targets, not permanent allowances.');
    return `${lines.join('\n')}\n`;
}

function buildStableKey(issue) {
    if (issue.tool !== 'eslint') {
        return issue.id;
    }
    if (issue.category === 'max-lines') {
        return issueId(['eslint', issue.category, issue.path, 'file']);
    }
    const functionName = issue.detail.match(/^Function '([^']+)' /)?.[1];
    if (functionName) {
        return issueId(['eslint', issue.category, issue.path, `function:${functionName}`]);
    }
    return issue.id;
}

function parseMetric(issue) {
    if (issue.tool !== 'eslint') {
        return undefined;
    }
    const patterns = {
        complexity: /^Function '.+' has a complexity of (\d+). Maximum allowed is (\d+).$/,
        'max-lines': /^File has too many lines \((\d+)\). Maximum allowed is (\d+)\.$/,
        'max-lines-per-function':
            /^(?:Function '.+'|Arrow function) has too many lines \((\d+)\). Maximum allowed is (\d+)\.$/,
        'max-params':
            /^(?:Function '.+'|Arrow function) has too many parameters \((\d+)\). Maximum allowed is (\d+)\.$/,
    };
    const names = {
        complexity: 'complexity',
        'max-lines': 'lines',
        'max-lines-per-function': 'functionLines',
        'max-params': 'arguments',
    };
    const match = issue.detail.match(patterns[issue.category]);
    if (!match) {
        return undefined;
    }
    return {
        name: names[issue.category],
        value: Number(match[1]),
        limit: Number(match[2]),
        direction: 'lowerIsBetter',
    };
}

function isComparableMetric(current, baseline) {
    return (
        current &&
        baseline &&
        current.name === baseline.name &&
        current.direction === 'lowerIsBetter' &&
        baseline.direction === 'lowerIsBetter'
    );
}

function comparisonKey(issue) {
    return issue.stableKey ?? issue.id;
}

function countTool(issues, tool) {
    return issues.filter((issue) => issue.tool === tool).length;
}

function countComparisonTool(comparisons, tool) {
    return comparisons.filter((comparison) => comparison.current.tool === tool).length;
}

function appendIssues(lines, title, issues) {
    if (issues.length === 0) {
        return;
    }
    lines.push('', `### ${title}`);
    for (const issue of issues) {
        lines.push(`- ${issue.tool} ${issue.category} ${issue.path} ${issue.detail}`);
    }
}

function appendComparisons(lines, title, comparisons) {
    if (comparisons.length === 0) {
        return;
    }
    lines.push('', `### ${title}`);
    for (const comparison of comparisons) {
        const issue = comparison.current;
        lines.push(
            `- ${issue.tool} ${issue.category} ${issue.path} baseline: ${comparison.baseline.metric.value}, current: ${issue.metric.value}, delta: ${comparison.delta}`,
        );
    }
}
