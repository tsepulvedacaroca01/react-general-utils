#!/usr/bin/env node
/**
 * Deterministically partitions E2E specs into N balanced shards using measured durations
 * (from a weights JSON file) or fallback estimates based on `it(` case counts.
 *
 * Usage:
 *   rg-e2e-shards 2/4 [--e2e-dir=e2e] [--specs-dir=e2e/src/e2e] [--weights-file=e2e/e2e-weights.json] [--spec-prefix=src/e2e/] [--suffix=.cy.ts]
 *   rg-e2e-shards --summary 4 [options]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SECONDS_PER_UNMEASURED_CASE = 0.6;

/** Lists every spec file under `dir` with POSIX separators, sorted lexicographically. */
export function listSpecs(dir, suffix = '.cy.ts') {
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir, { recursive: true })
    .map((file) => String(file).split(path.sep).join('/'))
    .filter((file) => file.endsWith(suffix))
    .sort();
}

/** Reads measured spec durations (`{ seconds: { [spec]: number } }`) if the file exists. */
export function readWeights(file) {
  return file && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).seconds ?? {} : {};
}

/** Estimated duration in seconds: measured weight, or `it(` count * 0.6s (minimum 1s). */
export function weightOf(spec, weights, dir) {
  if (typeof weights[spec] === 'number') return weights[spec];

  const cases = (fs.readFileSync(path.join(dir, spec), 'utf8').match(/\bit\(/g) ?? []).length;

  return Math.max(1, Math.round(cases * SECONDS_PER_UNMEASURED_CASE * 10) / 10);
}

/** Longest-first greedy assignment into the lightest shard (ties broken by path, then lowest shard index). */
export function splitIntoShards(specs, weightFor, count) {
  const shards = Array.from({ length: count }, () => ({ seconds: 0, specs: [] }));
  const ordered = [...specs].sort((a, b) => weightFor(b) - weightFor(a) || a.localeCompare(b));

  for (const spec of ordered) {
    const lightest = shards.reduce((best, candidate) => (candidate.seconds < best.seconds ? candidate : best));

    lightest.seconds += weightFor(spec);
    lightest.specs.push(spec);
  }

  return shards.map((shard) => ({ seconds: shard.seconds, specs: shard.specs.sort() }));
}

/** Returns the spec list for 1-based shard `index` of `count`. */
export function specsOfShard(
  index,
  count,
  {
    e2eDir = path.join(process.cwd(), 'e2e'),
    specsDir = path.join(e2eDir, 'src/e2e'),
    weightsFile = path.join(e2eDir, 'e2e-weights.json'),
    specPrefix = 'src/e2e/',
    suffix = '.cy.ts',
  } = {},
) {
  if (!Number.isInteger(index) || !Number.isInteger(count) || count < 1 || index < 1 || index > count) {
    throw new Error(`Shard "${index}/${count}" is not valid: use i/n with 1 <= i <= n.`);
  }

  const weights = readWeights(weightsFile);
  const shards = splitIntoShards(listSpecs(specsDir, suffix), (spec) => weightOf(spec, weights, specsDir), count);

  return shards[index - 1].specs.map((spec) => `${specPrefix}${spec}`);
}

function parseCliArgs(argv) {
  const positional = argv.filter((arg) => !arg.startsWith('--'));
  const summary = argv.includes('--summary');
  const e2eDir = path.resolve(argv.find((arg) => arg.startsWith('--e2e-dir='))?.slice('--e2e-dir='.length) ?? 'e2e');
  const specsDirArg = argv.find((arg) => arg.startsWith('--specs-dir='))?.slice('--specs-dir='.length);
  const weightsArg = argv.find((arg) => arg.startsWith('--weights-file='))?.slice('--weights-file='.length);
  const specPrefix = argv.find((arg) => arg.startsWith('--spec-prefix='))?.slice('--spec-prefix='.length) ?? 'src/e2e/';
  const suffix = argv.find((arg) => arg.startsWith('--suffix='))?.slice('--suffix='.length) ?? '.cy.ts';

  return {
    positional,
    summary,
    options: {
      e2eDir,
      specsDir: specsDirArg ? path.resolve(specsDirArg) : path.join(e2eDir, 'src/e2e'),
      weightsFile: weightsArg ? path.resolve(weightsArg) : path.join(e2eDir, 'e2e-weights.json'),
      specPrefix,
      suffix,
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { positional, summary, options } = parseCliArgs(process.argv.slice(2));

  if (summary) {
    const count = Number(positional[0] ?? 4);
    const weights = readWeights(options.weightsFile);
    const shards = splitIntoShards(
      listSpecs(options.specsDir, options.suffix),
      (spec) => weightOf(spec, weights, options.specsDir),
      count,
    );

    shards.forEach((shard, index) =>
      console.log(
        `shard ${index + 1}/${count}: ${String(Math.round(shard.seconds)).padStart(4)} s  ${shard.specs.length} specs`,
      ),
    );
  } else {
    const [index, count] = String(positional[0] ?? '').split('/').map(Number);

    try {
      console.log(specsOfShard(index, count, options).join(','));
    } catch (error) {
      console.error(error.message);
      process.exit(1);
    }
  }
}
