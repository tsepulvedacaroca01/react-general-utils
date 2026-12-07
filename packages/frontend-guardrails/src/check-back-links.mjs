#!/usr/bin/env node
/**
 * Back-link navigation guardrail: flags hand-written `Volver a …` / `Volver al …` strings
 * in `.tsx` files so navigation back links go through a shared `<BackLink>` component instead.
 *
 * Usage:
 *   rg-check-back-links [--root=<dir>] [--dirs=src,libs] [--allow-file=<relativePath>]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_BACK_LINK_PATTERN = /Volver a(l)? /;
export const DEFAULT_ALLOWED_PHRASES = [/Volver al inicio de sesión/];

const SKIPPED_DIRS = new Set(['node_modules', 'dist', '.next', 'coverage', '.git']);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIPPED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.tsx$/.test(entry.name) && !/\.(spec|test|cy)\.tsx$/.test(entry.name)) out.push(full);
  }
  return out;
}

export function checkBackLinks({
  root = process.cwd(),
  scanDirs = ['src', 'libs', 'apps'],
  pattern = DEFAULT_BACK_LINK_PATTERN,
  allowedPhrases = DEFAULT_ALLOWED_PHRASES,
  allowedFiles = new Set(),
} = {}) {
  const errors = [];

  for (const dir of scanDirs) {
    for (const file of walk(path.join(root, dir))) {
      const relative = path.relative(root, file).split(path.sep).join('/');
      if (allowedFiles.has(relative)) continue;

      fs.readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, index) => {
          const trimmed = line.trim();
          if (
            trimmed.startsWith('//') ||
            trimmed.startsWith('*') ||
            trimmed.startsWith('/*') ||
            trimmed.startsWith('{/*')
          ) {
            return;
          }
          if (!pattern.test(line)) return;
          if (allowedPhrases.some((phrase) => phrase.test(line))) return;

          errors.push(`${relative}:${index + 1}  hand-written back link label: use <BackLink> instead`);
        });
    }
  }

  return errors;
}

function parseCliArgs(argv) {
  const root = argv.find((arg) => arg.startsWith('--root='))?.slice('--root='.length) ?? process.cwd();
  const dirsArg = argv.find((arg) => arg.startsWith('--dirs='))?.slice('--dirs='.length);
  const allowedFiles = new Set(
    argv.filter((arg) => arg.startsWith('--allow-file=')).map((arg) => arg.slice('--allow-file='.length)),
  );

  return {
    root,
    scanDirs: dirsArg ? dirsArg.split(',').filter(Boolean) : undefined,
    allowedFiles,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const errors = checkBackLinks(parseCliArgs(process.argv.slice(2)));

  if (errors.length > 0) {
    console.error(errors.join('\n'));
    console.error(`\n${errors.length} back-link issue(s) found.`);
    process.exit(1);
  }

  console.log('check-back-links OK');
}
