import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { listSpecs, specsOfShard, splitIntoShards, weightOf } from './e2e-shards.mjs';

const weights = { a: 100, b: 60, c: 50, d: 40, e: 30, f: 20, g: 10 };
const weightFor = (spec) => weights[spec];

describe('splitIntoShards', () => {
  it('puts every spec in exactly one shard', () => {
    const shards = splitIntoShards(Object.keys(weights), weightFor, 3);

    assert.deepEqual(shards.flatMap((shard) => shard.specs).sort(), Object.keys(weights).sort());
  });

  it('is deterministic regardless of input ordering', () => {
    const forward = splitIntoShards(Object.keys(weights), weightFor, 3);
    const backward = splitIntoShards([...Object.keys(weights)].reverse(), weightFor, 3);

    assert.deepEqual(forward, backward);
  });

  it('keeps the heaviest shard within the heaviest spec of the lightest one', () => {
    const shards = splitIntoShards(Object.keys(weights), weightFor, 3);
    const seconds = shards.map((shard) => shard.seconds);

    assert.ok(Math.max(...seconds) - Math.min(...seconds) <= Math.max(...Object.values(weights)));
  });

  it('handles 1 shard and more shards than specs', () => {
    assert.equal(splitIntoShards(Object.keys(weights), weightFor, 1)[0].specs.length, 7);
    assert.equal(splitIntoShards(['a', 'b'], weightFor, 4).filter((shard) => shard.specs.length === 0).length, 2);
  });
});

describe('weightOf', () => {
  it('uses measured seconds when present', () => {
    assert.equal(weightOf('x.cy.ts', { 'x.cy.ts': 42.5 }, '.'), 42.5);
  });

  it('estimates unmeasured specs by counting it( cases', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-shards-'));
    try {
      fs.writeFileSync(path.join(dir, 'new.cy.ts'), "it('a', () => {});\nit('b', () => {});\nit('c', () => {});\n");
      assert.equal(weightOf('new.cy.ts', {}, dir), 1.8);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('specsOfShard', () => {
  it('splits real spec files in a temp directory without dropping or duplicating any', () => {
    const e2eDir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-dir-'));
    const specsDir = path.join(e2eDir, 'src/e2e');
    try {
      fs.mkdirSync(path.join(specsDir, 'auth'), { recursive: true });
      fs.writeFileSync(path.join(specsDir, 'auth/login.cy.ts'), "it('logs in', () => {});\n");
      fs.writeFileSync(path.join(specsDir, 'dashboard.cy.ts'), "it('loads', () => {});\nit('filters', () => {});\n");
      fs.writeFileSync(path.join(specsDir, 'settings.cy.ts'), "it('saves', () => {});\n");

      const all = listSpecs(specsDir).map((spec) => `src/e2e/${spec}`);
      const joined = [1, 2].flatMap((index) => specsOfShard(index, 2, { e2eDir, specsDir }));

      assert.deepEqual([...joined].sort(), all);
    } finally {
      fs.rmSync(e2eDir, { recursive: true, force: true });
    }
  });

  it('refuses invalid shard arguments', () => {
    assert.throws(() => specsOfShard(0, 4), /not valid/);
    assert.throws(() => specsOfShard(5, 4), /not valid/);
    assert.throws(() => specsOfShard(Number.NaN, 4), /not valid/);
  });
});
