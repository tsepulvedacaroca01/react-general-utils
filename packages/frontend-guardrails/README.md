# `@tsepulvedacaroca01/frontend-guardrails`

Zero-dependency Node.js (`>= 20`) guardrails usable both via CLI binaries and via programmatic ESM imports.

## CLI Binaries

- `rg-check-colors` — Flags hardcoded colors added in `.tsx` git diffs that break dark mode.
- `rg-check-performance` — Static checks for common React/Next.js bundle & re-render anti-patterns.
- `rg-check-assets` — Enforces static file weight budgets and verifies referenced public assets exist.
- `rg-check-back-links` — Prevents hand-written `Volver a …` navigation strings outside shared `BackLink` components.
- `rg-e2e-shards` — Deterministically partitions E2E spec files into balanced CI shards.

## Programmatic Usage

```js
import { checkAssets } from '@tsepulvedacaroca01/frontend-guardrails/check-assets';

const errors = checkAssets({
  root: process.cwd(),
  publicDir: 'public',
  scanDirs: ['src'],
  budgetBytes: 150 * 1024,
});
```
