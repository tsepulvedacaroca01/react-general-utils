#!/usr/bin/env node
/**
 * Static assets guardrail: enforces a per-file weight budget under `publicDir` and verifies
 * that every referenced asset path (e.g. `/logos/...`, `/favicon/...`) exists on disk.
 * Ignores non-regular files (such as unix sockets or FIFOs) and build/tool directories.
 *
 * Usage:
 *   rg-check-assets [--root=<dir>] [--public-dir=public] [--dirs=src,app,pages,libs] [--budget-kb=150]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_BUDGET_BYTES = 150 * 1024;
export const DEFAULT_REFERENCE_PATTERN = /['"`(](\/(?:logos|favicon)\/[A-Za-z0-9._/-]+\.[a-z0-9]+)/g;

const SKIPPED_DIRS = new Set(['node_modules', 'dist', '.next', '.nx', '.git', 'coverage']);

function walk(root, target, accept, out = []) {
  const absolute = path.join(root, target);
  if (!fs.existsSync(absolute)) return out;

  const stat = fs.lstatSync(absolute);
  if (stat.isFile()) {
    if (accept(absolute)) out.push(absolute);
    return out;
  }
  if (!stat.isDirectory()) return out;

  for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
    const child = path.join(target, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) walk(root, child, accept, out);
    } else if (entry.isFile() && accept(path.join(root, child))) {
      out.push(path.join(root, child));
    }
  }

  return out;
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

export function checkAssets({
  root = process.cwd(),
  publicDir = 'public',
  budgetBytes = DEFAULT_BUDGET_BYTES,
  scanDirs = ['src', 'app', 'pages', 'libs'],
  referencePattern = DEFAULT_REFERENCE_PATTERN,
  allowedOverBudget = new Set(),
} = {}) {
  const errors = [];

  for (const file of walk(root, publicDir, () => true)) {
    const relative = path.relative(path.join(root, publicDir), file).split(path.sep).join('/');
    const { size } = fs.statSync(file);
    if (size <= budgetBytes || allowedOverBudget.has(relative)) continue;

    errors.push(
      `${publicDir}/${relative}  ${kb(size)} (budget ${kb(budgetBytes)}): optimize asset size or add it to allowedOverBudget`,
    );
  }

  const codeFiles = scanDirs.flatMap((dir) =>
    walk(root, dir, (filePath) => /\.(tsx?|jsx?|mjs)$/.test(filePath) && !/\.(spec|test|cy)\./.test(filePath)),
  );

  for (const file of codeFiles) {
    const relative = path.relative(root, file).split(path.sep).join('/');
    for (const [, publicPath] of fs.readFileSync(file, 'utf8').matchAll(referencePattern)) {
      if (!fs.existsSync(path.join(root, publicDir, publicPath))) {
        errors.push(`${relative}  references ${publicPath}, which does not exist in ${publicDir}`);
      }
    }
  }

  return errors;
}

function parseCliArgs(argv) {
  const root = argv.find((arg) => arg.startsWith('--root='))?.slice('--root='.length) ?? process.cwd();
  const publicDir = argv.find((arg) => arg.startsWith('--public-dir='))?.slice('--public-dir='.length) ?? 'public';
  const dirsArg = argv.find((arg) => arg.startsWith('--dirs='))?.slice('--dirs='.length);
  const budgetKbArg = argv.find((arg) => arg.startsWith('--budget-kb='))?.slice('--budget-kb='.length);

  return {
    root,
    publicDir,
    scanDirs: dirsArg ? dirsArg.split(',').filter(Boolean) : undefined,
    budgetBytes: budgetKbArg ? Number(budgetKbArg) * 1024 : DEFAULT_BUDGET_BYTES,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const errors = checkAssets(parseCliArgs(process.argv.slice(2)));

  if (errors.length > 0) {
    console.error(errors.join('\n'));
    console.error(`\n${errors.length} static asset issue(s).`);
    process.exit(1);
  }

  console.log('check-assets OK');
}
