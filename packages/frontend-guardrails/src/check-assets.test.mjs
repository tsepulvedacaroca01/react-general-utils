import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'check-assets.mjs');

function makeRoot() {
  const root = mkdtempSync(path.join(tmpdir(), 'check-assets-'));
  mkdirSync(path.join(root, 'public/logos'), { recursive: true });
  mkdirSync(path.join(root, 'src/ui'), { recursive: true });
  writeFileSync(path.join(root, 'public/logos/a.png'), 'x');
  return root;
}

const run = (root, extraArgs = []) =>
  spawnSync(process.execPath, [SCRIPT, ...extraArgs], { cwd: root, encoding: 'utf8' });

function listenOnSocket(socketPath) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(socketPath, () => resolve(server));
  });
}

describe('check-assets', () => {
  it('passes when every referenced logo exists and fits the budget', () => {
    const root = makeRoot();
    try {
      writeFileSync(path.join(root, 'src/ui/a.tsx'), "export const src = '/logos/a.png';\n");
      assert.equal(run(root).status, 0);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('fails on a reference to a file missing from public', () => {
    const root = makeRoot();
    try {
      writeFileSync(path.join(root, 'src/ui/a.tsx'), "export const src = '/logos/missing.png';\n");
      const { status, stderr } = run(root);
      assert.equal(status, 1);
      assert.match(stderr, /missing\.png/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('fails when an asset exceeds the configured budget', () => {
    const root = makeRoot();
    try {
      writeFileSync(path.join(root, 'public/logos/huge.png'), Buffer.alloc(2048));
      const { status, stderr } = run(root, ['--budget-kb=1']);
      assert.equal(status, 1);
      assert.match(stderr, /huge\.png/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('ignores unix sockets next to code and inside tool directories such as .nx', async () => {
    const root = makeRoot();
    mkdirSync(path.join(root, '.nx/workspace-data/d'), { recursive: true });
    const servers = [
      await listenOnSocket(path.join(root, '.nx/workspace-data/d/d.sock')),
      await listenOnSocket(path.join(root, 'src/ui/stray.sock')),
    ];
    try {
      writeFileSync(path.join(root, 'src/ui/a.tsx'), "export const src = '/logos/a.png';\n");
      const { status, stderr } = run(root);
      assert.equal(status, 0, stderr);
    } finally {
      servers.forEach((server) => server.close());
      rmSync(root, { recursive: true, force: true });
    }
  });
});
