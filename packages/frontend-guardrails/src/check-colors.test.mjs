import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findFixedColorsInDiff, hasForbiddenColor } from './check-colors.mjs';

describe('check-colors', () => {
  it('flags hardcoded hex, rgb, white/black, and grey tokens', () => {
    assert.equal(hasForbiddenColor("sx={{ color: '#00677d' }}"), true);
    assert.equal(hasForbiddenColor('sx={{ bgcolor: "rgba(255, 0, 0, 0.5)" }}'), true);
    assert.equal(hasForbiddenColor("sx={{ color: 'white' }}"), true);
    assert.equal(hasForbiddenColor("sx={{ borderColor: 'grey.300' }}"), true);
  });

  it('allows theme tokens, contrast helpers, black shadows, and keep-color comments', () => {
    assert.equal(hasForbiddenColor("sx={{ color: 'text.secondary' }}"), false);
    assert.equal(hasForbiddenColor("sx={{ color: readableColor('#00677d') }}"), false);
    assert.equal(hasForbiddenColor("sx={{ boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)' }}"), false);
    assert.equal(hasForbiddenColor("sx={{ color: '#fff' }} // keep-color: dark overlay"), false);
  });

  it('extracts line numbers from unified git diff while skipping spec files', () => {
    const diff = [
      '+++ b/src/Card.tsx',
      '@@ -10,0 +11,2 @@',
      "+const ok = 'text.primary';",
      "+const bad = '#ff0000';",
      '+++ b/src/Card.spec.tsx',
      '@@ -1,0 +1,1 @@',
      "+const ignored = '#ff0000';",
    ].join('\n');

    const findings = findFixedColorsInDiff(diff);
    assert.equal(findings.length, 1);
    assert.match(findings[0], /^src\/Card\.tsx:12/);
  });
});
