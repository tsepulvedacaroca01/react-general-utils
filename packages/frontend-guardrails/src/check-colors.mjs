#!/usr/bin/env node
/**
 * Dark-mode color guard: scans added lines in `.tsx` files (git diff against a base ref,
 * plus untracked `.tsx` files) for hardcoded colors (`#hex`, `rgb()/rgba()`, `'white'`/`'black'`,
 * `grey.N`/`grey[N]`) unless routed through theme/contrast helpers or annotated with `// keep-color: <reason>`.
 *
 * Usage:
 *   rg-check-colors [--base=<ref>] [--strict] [--root=<dir>] [--skip=<regex>]
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_SKIP_PATTERNS = [/\.(spec|test|cy)\.tsx$/];

export const FIXED_COLOR_PATTERNS = [
  /['"`]#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?['"`]/,
  /rgba?\(\s*\d/,
  /['"](?:white|black)['"]/,
  /['"]grey\.\d{2,3}['"]|\bgrey\[\d{2,3}\]/,
];

export const DEFAULT_ALLOWED_PATTERNS = [
  /keep-color/,
  /\b(?:readableColor|tintColor|pastelBackground|softChipColors|ensureContrast|tealAccent)\(/,
  /[Ss]hadow\b.*rgba\(\s*0\s*,\s*0\s*,\s*0/,
  /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,[^)]*\).*[Ss]hadow/,
];

export function hasForbiddenColor(
  lineText,
  { fixedPatterns = FIXED_COLOR_PATTERNS, allowedPatterns = DEFAULT_ALLOWED_PATTERNS } = {},
) {
  return (
    fixedPatterns.some((rule) => rule.test(lineText)) &&
    !allowedPatterns.some((rule) => rule.test(lineText))
  );
}

export function findFixedColorsInDiff(
  diffText,
  { skipPatterns = DEFAULT_SKIP_PATTERNS, allowedPatterns = DEFAULT_ALLOWED_PATTERNS } = {},
) {
  const findings = [];
  let file = null;
  let line = 0;

  for (const row of diffText.split('\n')) {
    if (row.startsWith('+++ ')) {
      file = row.startsWith('+++ b/') ? row.slice(6) : null;
      continue;
    }

    const hunk = row.match(/^@@ -\d+(?:,\d+)? \+(\d+)/);
    if (hunk) {
      line = Number(hunk[1]);
      continue;
    }

    if (!file || !row.startsWith('+')) continue;

    const text = row.slice(1);
    if (!skipPatterns.some((rule) => rule.test(file)) && hasForbiddenColor(text, { allowedPatterns })) {
      findings.push(`${file}:${line}  ${text.trim().slice(0, 110)}`);
    }

    line += 1;
  }

  return findings;
}

function runGit(root, args) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 64 * 1024 * 1024,
  });
}

function refExists(root, ref) {
  try {
    runGit(root, ['rev-parse', '--verify', ref]);
    return true;
  } catch {
    return false;
  }
}

export function checkColors({
  root = process.cwd(),
  base,
  skipPatterns = DEFAULT_SKIP_PATTERNS,
  allowedPatterns = DEFAULT_ALLOWED_PATTERNS,
} = {}) {
  const resolvedBase =
    base ??
    ['origin/main', 'main', 'origin/stable', 'stable', 'HEAD'].find((candidate) => refExists(root, candidate));

  if (!resolvedBase || !refExists(root, resolvedBase)) {
    return {
      base: resolvedBase ?? '(none)',
      findings: [],
      missingBase: true,
    };
  }

  const from = resolvedBase === 'HEAD' ? 'HEAD' : runGit(root, ['merge-base', 'HEAD', resolvedBase]).trim();
  const diff = runGit(root, ['diff', '--unified=0', '--no-color', from, '--', '*.tsx']);
  const untracked = runGit(root, ['ls-files', '--others', '--exclude-standard', '--', '*.tsx'])
    .split('\n')
    .filter(Boolean);

  const findings = findFixedColorsInDiff(diff, { skipPatterns, allowedPatterns });

  for (const newFile of untracked) {
    if (skipPatterns.some((rule) => rule.test(newFile))) continue;

    readFileSync(path.join(root, newFile), 'utf8')
      .split('\n')
      .forEach((text, index) => {
        if (hasForbiddenColor(text, { allowedPatterns })) {
          findings.push(`${newFile}:${index + 1}  ${text.trim().slice(0, 110)}`);
        }
      });
  }

  return { base: resolvedBase, findings, missingBase: false };
}

function parseCliArgs(argv) {
  const strict = argv.includes('--strict');
  const base = argv.find((arg) => arg.startsWith('--base='))?.slice('--base='.length);
  const root = argv.find((arg) => arg.startsWith('--root='))?.slice('--root='.length) ?? process.cwd();
  const extraSkips = argv
    .filter((arg) => arg.startsWith('--skip='))
    .map((arg) => new RegExp(arg.slice('--skip='.length)));

  return { strict, base, root, skipPatterns: [...DEFAULT_SKIP_PATTERNS, ...extraSkips] };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { strict, base, root, skipPatterns } = parseCliArgs(process.argv.slice(2));
  const result = checkColors({ root, base, skipPatterns });

  if (result.missingBase) {
    console.warn(`check-colors: git reference "${result.base}" not found; pass --base=<ref>.`);
    process.exit(strict ? 1 : 0);
  }

  if (result.findings.length === 0) {
    console.log(`check-colors (${result.base}): no new hardcoded colors found in .tsx files.`);
    process.exit(0);
  }

  console.warn(`\ncheck-colors (${result.base}): hardcoded colors added that may break dark mode:`);
  result.findings.forEach((finding) => console.warn(`  - ${finding}`));
  console.warn(
    '\nUse theme tokens (\'text.secondary\', \'divider\', \'action.hover\'…), contrast helpers, or `// keep-color: <reason>`.',
  );
  process.exit(strict ? 1 : 0);
}
