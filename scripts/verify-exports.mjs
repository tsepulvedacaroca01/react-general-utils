#!/usr/bin/env node
// Verifica los invariantes de empaquetado, tree-shaking y privacidad pública en todo el monorepo:
//   1. Ningún paquete tiene barrel raíz (`src/index.ts` o `src/index.tsx`).
//   2. Todo módulo `src/**/*.{ts,tsx}` (excluyendo specs, tests, `.d.ts` y `test/**`) tiene un
//      subpath explícito en `package.json#exports`. Con `--built`, además valida que todos los
//      artefactos referenciados en `exports` existan en disco (`dist/`, etc.).
//   3. Cero imports raíz de runtime a `@mui/material` o `@mui/icons-material` en `src/`
//      (se permiten imports por subruta y `import type { ... } from '@mui/material'`).
//   4. Cero términos filtrados de proyectos privados en `packages/` y `docs/`.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PACKAGES_DIR = path.join(ROOT_DIR, 'packages');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');

const CHECK_BUILT = process.argv.includes('--built');

const SKIP_DIRS = new Set(['node_modules', 'dist', 'coverage', '.git']);

// Patrones genéricos de secretos y rutas locales prohibidos en un repositorio público.
// Para bloquear términos privados adicionales de una organización sin commitearlos aquí,
// definir la variable de entorno `LEAK_DENYLIST="termino1,termino2"`.
const LEAK_PATTERNS = [
  { label: 'google-api-key', regex: /AIza[0-9A-Za-z_-]{10,}/ },
  { label: 'github-token', regex: /(?:ghp|gho|ghu|ghs)_[0-9A-Za-z]{10,}/ },
  { label: 'private-key', regex: /BEGIN [A-Z ]*PRIVATE KEY/ },
  { label: 'aws-key', regex: /AKIA[0-9A-Z]{16}/ },
  { label: 'file-uri', regex: /file:\/\//i },
  ...(process.env.LEAK_DENYLIST || '')
    .split(',')
    .map((term) => term.trim())
    .filter(Boolean)
    .map((term) => ({
      label: `denylist:${term}`,
      regex: new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
    })),
];

// Detecta imports de valor desde la raíz exacta `@mui/material` o `@mui/icons-material`
// (ignorando `import type { ... }` e imports por ruta como `@mui/material/styles`).
const BARE_MUI_IMPORT_REGEX =
  /^\s*import\s+(?!type\s+)(?:[\s\S]*?\s+from\s+)?['"](@mui\/(?:material|icons-material))['"]\s*;?/gm;

const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
  '.md',
  '.yml',
  '.yaml',
  '.css',
]);

function walkFiles(dir, predicate = () => true, acc = []) {
  if (!fs.existsSync(dir)) return acc;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;

    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, acc);
    } else if (predicate(full, entry.name)) {
      acc.push(full);
    }
  }

  return acc;
}

function isPublicTsSource(srcDir, fullPath) {
  const rel = path.relative(srcDir, fullPath).replace(/\\/g, '/');

  if (!rel.endsWith('.ts') && !rel.endsWith('.tsx')) return false;
  if (rel.endsWith('.d.ts')) return false;
  if (/\.(spec|test)\.[tj]sx?$/.test(rel)) return false;
  if (rel.startsWith('test/') || rel.includes('/test/')) return false;

  const baseName = rel.split('/').pop() ?? '';
  if (baseName.startsWith('_')) return false;

  return true;
}

function collectExportTargets(exportsField) {
  const targets = [];

  function visit(node) {
    if (typeof node === 'string') {
      targets.push(node);
    } else if (node && typeof node === 'object') {
      for (const value of Object.values(node)) visit(value);
    }
  }

  visit(exportsField);

  return targets;
}

const errors = [];
let checkedPackages = 0;

if (fs.existsSync(PACKAGES_DIR)) {
  const packageDirs = fs
    .readdirSync(PACKAGES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(PACKAGES_DIR, entry.name))
    .sort();

  for (const pkgDir of packageDirs) {
    const pkgJsonPath = path.join(pkgDir, 'package.json');
    const srcDir = path.join(pkgDir, 'src');

    if (!fs.existsSync(pkgJsonPath) || !fs.existsSync(srcDir)) continue;

    const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
    if (!pkg.exports || typeof pkg.exports !== 'object') continue;

    checkedPackages += 1;
    const pkgName = pkg.name || path.basename(pkgDir);

    // 1. Sin barrel raíz `src/index.ts` ni `src/index.tsx`
    for (const barrel of ['index.ts', 'index.tsx']) {
      const barrelPath = path.join(srcDir, barrel);
      if (fs.existsSync(barrelPath)) {
        errors.push(`[barrel] ${pkgName}: archivo raíz prohibido encontrado (${path.relative(ROOT_DIR, barrelPath)})`);
      }
    }

    // 2. Cada módulo público `src/**/*.{ts,tsx}` debe figurar en `package.json#exports`
    const tsSources = walkFiles(srcDir, (full) => isPublicTsSource(srcDir, full));
    for (const file of tsSources) {
      const relNoExt = path
        .relative(srcDir, file)
        .replace(/\\/g, '/')
        .replace(/\.tsx?$/, '');
      const expectedSubpath = `./${relNoExt}`;

      if (!(expectedSubpath in pkg.exports)) {
        errors.push(
          `[exports] ${pkgName}: falta el subpath "${expectedSubpath}" en package.json#exports (origen: ${path.relative(ROOT_DIR, file)})`,
        );
      }
    }

    // Con --built: todo archivo referenciado en `package.json#exports` debe existir en disco
    if (CHECK_BUILT) {
      for (const target of collectExportTargets(pkg.exports)) {
        const resolved = path.resolve(pkgDir, target);
        if (!fs.existsSync(resolved)) {
          errors.push(
            `[built] ${pkgName}: artefacto declarado en exports no existe en disco (${target})`,
          );
        }
      }
    }

    // 3. Cero imports raíz a `@mui/material` o `@mui/icons-material` en `src/`
    const allSrcFiles = walkFiles(srcDir, (_full, name) => /\.[tj]sx?$/.test(name));
    for (const file of allSrcFiles) {
      const content = fs.readFileSync(file, 'utf8');
      BARE_MUI_IMPORT_REGEX.lastIndex = 0;
      let match;
      while ((match = BARE_MUI_IMPORT_REGEX.exec(content)) !== null) {
        const line = content.slice(0, match.index).split('\n').length;
        errors.push(
          `[mui-import] ${pkgName}: import raíz prohibido "${match[1]}" en ${path.relative(ROOT_DIR, file)}:${line} (usa import por subruta o \`import type\`)`,
        );
      }
    }
  }
}

// 4. Cero términos de proyectos privados en `packages/` y `docs/`
const scanDirs = [PACKAGES_DIR, DOCS_DIR].filter((dir) => fs.existsSync(dir));
for (const dir of scanDirs) {
  const files = walkFiles(dir, (_full, name) => TEXT_EXTENSIONS.has(path.extname(name).toLowerCase()));

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    for (const { label, regex } of LEAK_PATTERNS) {
      const match = regex.exec(content);
      if (match) {
        const line = content.slice(0, match.index).split('\n').length;
        errors.push(
          `[privacy] Término privado "${label}" detectado en ${path.relative(ROOT_DIR, file)}:${line}`,
        );
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`verify-exports falló con ${errors.length} error(es):\n`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `verify-exports OK (${checkedPackages} paquete(s) verificados${CHECK_BUILT ? ', artefactos dist/ comprobados' : ''}).`,
);
