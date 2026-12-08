import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { checkPerformance } from './check-performance.mjs';

describe('check-performance', () => {
  it('detects forbidden patterns and ignores comments', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'check-perf-'));
    try {
      mkdirSync(path.join(root, 'src/components/inputs'), { recursive: true });
      mkdirSync(path.join(root, 'src/components/sweet-alert'), { recursive: true });

      writeFileSync(
        path.join(root, 'src/Bad.tsx'),
        [
          "// import { motion } from 'framer-motion'; (commented out)",
          "import { motion } from 'framer-motion';",
          "import { useTranslation } from 'react-i18next';",
          "import Swal from 'sweetalert2';",
          'export const hoc = withModal(Component);',
          "import { domAnimation } from 'framer-motion';",
        ].join('\n'),
      );

      writeFileSync(
        path.join(root, 'src/components/sweet-alert/facade.ts'),
        "import Swal from 'sweetalert2';\nexport default Swal;\n",
      );

      writeFileSync(
        path.join(root, 'src/components/inputs/Select.tsx'),
        ['export function Select({', '  options = [],', '}) { return null; }'].join('\n'),
      );

      const errors = checkPerformance({ root, scanDirs: ['src'] });
      assert.equal(errors.length, 6);
      assert.ok(errors.some((e) => e.includes('src/Bad.tsx:2') && e.includes('framer-motion')));
      assert.ok(errors.some((e) => e.includes('src/Bad.tsx:3') && e.includes('react-i18next')));
      assert.ok(errors.some((e) => e.includes('src/Bad.tsx:4') && e.includes('sweetalert2')));
      assert.ok(errors.some((e) => e.includes('src/Bad.tsx:5') && e.includes('withModal')));
      assert.ok(errors.some((e) => e.includes('src/Bad.tsx:6') && e.includes('domAnimation')));
      assert.ok(errors.some((e) => e.includes('src/components/inputs/Select.tsx:2')));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('passes cleanly on compliant code', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'check-perf-ok-'));
    try {
      mkdirSync(path.join(root, 'src/animation'), { recursive: true });
      writeFileSync(
        path.join(root, 'src/animation/domAnimationFeatures.ts'),
        "import { domAnimation } from 'framer-motion';\nexport { domAnimation };\n",
      );
      writeFileSync(
        path.join(root, 'src/Good.tsx'),
        "import { m } from 'framer-motion';\nexport const Box = withModalActions(m.div);\n",
      );
      assert.deepEqual(checkPerformance({ root, scanDirs: ['src'] }), []);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
