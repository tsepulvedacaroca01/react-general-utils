import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { checkBackLinks } from './check-back-links.mjs';

describe('check-back-links', () => {
  it('flags hand-written back links while respecting comments, allowed phrases, and allowed files', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'check-back-links-'));
    try {
      mkdirSync(path.join(root, 'src/pages'), { recursive: true });
      mkdirSync(path.join(root, 'src/nav'), { recursive: true });

      writeFileSync(
        path.join(root, 'src/pages/Detail.tsx'),
        [
          '// Volver a la lista',
          '<a href="/login">Volver al inicio de sesión</a>',
          '<a href="/items">Volver a los elementos</a>',
        ].join('\n'),
      );

      writeFileSync(
        path.join(root, 'src/nav/BackLink.tsx'),
        'export const BackLink = () => <a>Volver a {label}</a>;\n',
      );

      const errors = checkBackLinks({
        root,
        scanDirs: ['src'],
        allowedFiles: new Set(['src/nav/BackLink.tsx']),
      });

      assert.equal(errors.length, 1);
      assert.match(errors[0], /^src\/pages\/Detail\.tsx:3/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
