#!/usr/bin/env node
/**
 * Actualiza en bloque la versión del `package.json` raíz y de todos los paquetes
 * bajo `packages/<name>/package.json`.
 *
 * Uso:
 *   node scripts/bump-version.mjs 0.2.0
 *   node scripts/bump-version.mjs 0.2.0 --dry-run
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SEMVER_RE =
  /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const rawVersion = args.find((arg) => !arg.startsWith('--'));

if (!rawVersion) {
  console.error('Uso: node scripts/bump-version.mjs <version> [--dry-run]');
  console.error('Ejemplo: node scripts/bump-version.mjs 0.2.0');
  process.exit(1);
}

const nextVersion = rawVersion.replace(/^v/, '');

if (!SEMVER_RE.test(nextVersion)) {
  console.error(`Versión SemVer inválida: "${rawVersion}". Usa el formato X.Y.Z (p. ej. 0.2.0).`);
  process.exit(1);
}

const packagesDir = path.join(repoRoot, 'packages');
const packageDirs = fs
  .readdirSync(packagesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => path.join(packagesDir, entry.name, 'package.json'))
  .filter((pkgPath) => fs.existsSync(pkgPath))
  .sort();

const targetFiles = [path.join(repoRoot, 'package.json'), ...packageDirs];

const updates = [];

for (const filePath of targetFiles) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  const prevVersion = parsed.version;

  parsed.version = nextVersion;

  if (!dryRun) {
    fs.writeFileSync(filePath, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
  }

  updates.push({
    file: path.relative(repoRoot, filePath),
    name: parsed.name,
    from: prevVersion,
    to: nextVersion,
  });
}

const prefix = dryRun ? '[dry-run] ' : '';
console.log(`${prefix}Versiones actualizadas a ${nextVersion}:`);
for (const entry of updates) {
  console.log(`  - ${entry.name} (${entry.file}): ${entry.from} -> ${entry.to}`);
}

if (!dryRun) {
  console.log('');
  console.log('Siguientes pasos para publicar:');
  console.log(`  git add package.json packages/*/package.json`);
  console.log(`  git commit -m "chore: release v${nextVersion}"`);
  console.log(`  git tag v${nextVersion}`);
  console.log(`  git push origin main --tags`);
}
