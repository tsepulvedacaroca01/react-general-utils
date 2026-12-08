#!/usr/bin/env node
/**
 * Static performance guardrail for React/Next.js codebases.
 *
 * Rules verified:
 *  1. Avoid importing `motion` from `framer-motion` (prefer `m` + `LazyMotion`).
 *  2. Avoid importing `i18next` / `react-i18next` when using a lightweight translator.
 *  3. Avoid importing `sweetalert2` directly outside a lazy facade directory.
 *  4. Avoid Redux `connect` selectors that map the entire `currentStore`.
 *  5. Avoid writing URL search params on every keystroke (`setParams({ search: e.target.value })`).
 *  6. Avoid inline arrow functions in `ActionsComponent={(` on pagination components.
 *  7. Avoid importing eager date pickers inside filter directories.
 *  8. Avoid fresh `[]` / `{}` default prop literals in memoized input directories.
 *  9. Avoid subscribing with state HOCs (`withModal`, `withDrawer`, `withTour`) where action-only HOCs suffice.
 * 10. Avoid importing `domAnimation` eagerly outside lazy feature modules (prefer `loadDomAnimation`).
 *
 * Usage:
 *   rg-check-performance [--root=<dir>] [--dirs=src,libs]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SKIPPED_DIRS = new Set(['node_modules', 'dist', '.next', 'cypress', 'coverage', '.git']);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIPPED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(tsx?|mjs)$/.test(entry.name) && !/\.(cy|spec|test)\.(tsx?)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

export function stripCommentsPreservingLines(raw) {
  return raw
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' '))
    .replace(/^\s*\/\/.*$/gm, (line) => ' '.repeat(line.length));
}

export function checkPerformance({
  root = process.cwd(),
  scanDirs = ['src', 'libs', 'apps'],
  sweetalertFacadeDirs = ['libs/components/commons/src/sweet-alert/', 'src/components/sweet-alert/'],
  allowSweetalert = new Set(),
  filterDirs = ['libs/components/components/src/filters/', 'src/components/filters/'],
  memoizedInputDirs = ['libs/components/commons/src/inputs/', 'src/components/inputs/'],
  stateHocFiles = new Set(),
  stateHocNames = ['Modal', 'Drawer', 'Tour'],
  allowDomAnimationFiles = new Set(),
} = {}) {
  const errors = [];
  const fail = (file, line, message) => errors.push(`${file}:${line}  ${message}`);
  const stateHocRegex =
    stateHocNames.length > 0 ? new RegExp(`\\bwith(${stateHocNames.join('|')})\\b(?!Actions)`, 'g') : null;

  for (const dir of scanDirs) {
    for (const absolute of walk(path.join(root, dir))) {
      const file = path.relative(root, absolute).split(path.sep).join('/');
      const source = stripCommentsPreservingLines(fs.readFileSync(absolute, 'utf8'));
      const lines = source.split('\n');
      const lineOf = (index) => source.slice(0, index).split('\n').length;

      // 1. motion.*
      for (const match of source.matchAll(/import\s*\{[^}]*\bmotion\b[^}]*\}\s*from\s*['"]framer-motion['"]/g)) {
        fail(file, lineOf(match.index), '`motion` from framer-motion: use `m.*` with `LazyMotion`');
      }

      // 2. i18next
      for (const match of source.matchAll(/from\s*['"](react-i18next|i18next)['"]/g)) {
        fail(file, lineOf(match.index), `\`${match[1]}\`: use the lightweight translator instead`);
      }

      // 3. sweetalert2 outside facade
      const inSweetalertFacade = sweetalertFacadeDirs.some((prefix) => file.startsWith(prefix));
      if (!inSweetalertFacade && !allowSweetalert.has(file)) {
        for (const match of source.matchAll(/from\s*['"](sweetalert2|sweetalert2-react-content)['"]/g)) {
          fail(file, lineOf(match.index), 'direct `sweetalert2` import: use the lazy facade instead');
        }
      }

      // 4. whole-store connect
      for (const match of source.matchAll(/=>\s*\(\{\s*currentStore\b/g)) {
        fail(file, lineOf(match.index), '`connect` mapping full `currentStore`: select only the required slice');
      }

      // 5. search written on every keystroke
      for (const match of source.matchAll(/setParams\(\s*\{\s*search:\s*(?:e|event)\.target\.value/g)) {
        fail(file, lineOf(match.index), 'search input writes URL on every keystroke: use a debounced search field');
      }

      // 6. inline ActionsComponent
      for (const match of source.matchAll(/ActionsComponent=\{\s*\(/g)) {
        fail(file, lineOf(match.index), 'inline `ActionsComponent` creates a new component type on every render');
      }

      // 7. eager date picker inside filter components
      if (filterDirs.some((prefix) => file.startsWith(prefix))) {
        const match = source.match(/inputs\/(DatePicker|DateTimePicker|TimePicker)['"]/);
        if (match && match.index !== undefined) {
          fail(file, lineOf(match.index), 'filter component imports eager date picker: use a lazy wrapper');
        }
      }

      // 8. fresh [] / {} default props in memoized inputs
      if (memoizedInputDirs.some((prefix) => file.startsWith(prefix)) && !file.includes('/utils/')) {
        lines.forEach((text, i) => {
          if (/^\s+\w+\s*=\s*(\[\]|\{\}),?\s*$/.test(text) && !text.includes('const ')) {
            fail(file, i + 1, 'fresh `[]`/`{}` default prop breaks React.memo: hoist to a module constant');
          }
        });
      }

      // 9. state HOCs where action-only HOCs suffice
      if (stateHocRegex && !stateHocFiles.has(file) && !file.endsWith('/connected.ts')) {
        for (const match of source.matchAll(stateHocRegex)) {
          fail(file, lineOf(match.index), `\`with${match[1]}\` subscribes to slice state: use \`with${match[1]}Actions\` unless reading state`);
        }
      }
      // 10. eager domAnimation outside dedicated lazy module
      const isDomAnimationFeatureFile =
        allowDomAnimationFiles.has(file) || /(?:^|\/)domAnimationFeatures\.(tsx?|mts|js)$/.test(file);
      if (!isDomAnimationFeatureFile) {
        for (const match of source.matchAll(/import\s*\{[^}]*\bdomAnimation\b[^}]*\}\s*from\s*['"]framer-motion['"]/g)) {
          fail(
            file,
            lineOf(match.index),
            'eager `domAnimation` import from framer-motion: load asynchronously via `loadDomAnimation`',
          );
        }
      }
    }
  }

  return errors;
}

function parseCliArgs(argv) {
  const root = argv.find((arg) => arg.startsWith('--root='))?.slice('--root='.length) ?? process.cwd();
  const dirsArg = argv.find((arg) => arg.startsWith('--dirs='))?.slice('--dirs='.length);
  const scanDirs = dirsArg ? dirsArg.split(',').filter(Boolean) : undefined;

  return { root, scanDirs };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const errors = checkPerformance(parseCliArgs(process.argv.slice(2)));

  if (errors.length > 0) {
    console.error(`${errors.length} performance guardrail issue(s):\n${errors.map((e) => `  ${e}`).join('\n')}`);
    process.exit(1);
  }

  console.log('check-performance OK');
}
