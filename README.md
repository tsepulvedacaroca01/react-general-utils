# `react-general-utils`

Reusable TypeScript/React utility packages, zero-dependency frontend guardrail scripts, and shared UI/state/viewer kits published under the `@tsepulvedacaroca01/*` scope.

## Packages

| Package | Status | Description |
|---|---|---|
| [`@tsepulvedacaroca01/react-utils`](./packages/react-utils) | Ready | Pure TypeScript utilities for numbers, dates, strings, Chilean RUT validation/masking, DOM helpers, objects, Formik cleanup, API field errors, micro-i18n, table column preferences, guided tours, URL safety, and role permissions. |
| [`@tsepulvedacaroca01/frontend-guardrails`](./packages/frontend-guardrails) | Ready | Zero-dependency Node.js CLI & programmatic guardrail checks (`check-colors`, `check-performance`, `check-assets`, `check-back-links`, `e2e-shards`). |
| [`@tsepulvedacaroca01/mui-kit`](./packages/mui-kit) | Ready | Material UI v9 theme helpers, color-mode persistence, WCAG contrast utilities, and reusable UI primitives. |
| [`@tsepulvedacaroca01/redux-kit`](./packages/redux-kit) | Ready | Decoupled Axios RTK Query `baseQuery` factory, DRF/JWT API types, generic overlay slices (modal, drawer, wizard, media-viewer, metric, tour), `GlobalOverlays`, `PermissionsProvider`/`PermissionGate`, modal primitives, and server-side autocomplete. |
| [`@tsepulvedacaroca01/document-viewers`](./packages/document-viewers) | Ready | Lazy-loaded PDF, DOCX, XLSX, and image preview components with subpath isolation. |

---

## Installation — Dual Distribution Channels

Every tagged release publishes all 5 packages through **two synchronized channels**:

### Channel 1 (Recommended for Docker / Cloud Build / CI): Public GitHub Release `.tgz` Tarballs (Zero-Auth)

Because this repository is public, every GitHub Release attaches deterministic `.tgz` tarballs (`<short-name>-<version>.tgz`) that install directly over HTTPS **without requiring a `GITHUB_TOKEN`, personal access token, or `.npmrc` secret mounts** in Docker or Cloud Build:

```json
{
  "dependencies": {
    "@tsepulvedacaroca01/react-utils": "https://github.com/tsepulvedacaroca01/react-general-utils/releases/download/v0.2.0/react-utils-0.2.0.tgz",
    "@tsepulvedacaroca01/mui-kit": "https://github.com/tsepulvedacaroca01/react-general-utils/releases/download/v0.2.0/mui-kit-0.2.0.tgz",
    "@tsepulvedacaroca01/redux-kit": "https://github.com/tsepulvedacaroca01/react-general-utils/releases/download/v0.2.0/redux-kit-0.2.0.tgz",
    "@tsepulvedacaroca01/document-viewers": "https://github.com/tsepulvedacaroca01/react-general-utils/releases/download/v0.2.0/document-viewers-0.2.0.tgz"
  },
  "devDependencies": {
    "@tsepulvedacaroca01/frontend-guardrails": "https://github.com/tsepulvedacaroca01/react-general-utils/releases/download/v0.2.0/frontend-guardrails-0.2.0.tgz"
  }
}
```

Or install directly via CLI:

```bash
pnpm add https://github.com/tsepulvedacaroca01/react-general-utils/releases/download/v0.2.0/redux-kit-0.2.0.tgz
```

### Channel 2: GitHub Packages Registry (`@tsepulvedacaroca01/*`)

Add the registry mapping to your consumer repository's `.npmrc`:

```ini
@tsepulvedacaroca01:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Install or upgrade with standard SemVer ranges:

```bash
pnpm add @tsepulvedacaroca01/react-utils @tsepulvedacaroca01/mui-kit @tsepulvedacaroca01/redux-kit @tsepulvedacaroca01/document-viewers
pnpm add -D @tsepulvedacaroca01/frontend-guardrails

# Upgrade all scoped packages to latest published versions
pnpm up "@tsepulvedacaroca01/*"
```

> In Docker builds consuming GitHub Packages, mount `.npmrc` ephemerally with BuildKit (`--mount=type=secret,id=npmrc,target=/root/.npmrc`) and keep `ignore-scripts=true`. Prefer Channel 1 (`.tgz` tarballs) whenever you want zero-auth builds.

---

## Optional Peer Dependencies

All framework and utility peers remain external (`peerDependencies`) so consumers never duplicate React, Emotion, MUI, or Redux instances.

### `@tsepulvedacaroca01/react-utils`

| Subpath | Optional Peer Dependency |
|---|---|
| `date-format/*` | `dayjs` |
| `rut/rutSchema` | `yup` |
| All other subpaths | Zero dependencies |

### `@tsepulvedacaroca01/redux-kit`

| Subpath | Peer Dependencies |
|---|---|
| `api/types/*`, `utils/*`, `reducers/*/slice`, `reducers/*/types` | `@reduxjs/toolkit`, `react`, `react-redux` |
| `base-query/createAxiosBaseQuery` | `@reduxjs/toolkit`, `axios` |
| `permissions/*` | `react` |
| `reducers/modal/{ModalTemplate,DialogSkeleton,ModalHost}`, `reducers/drawer/{DrawerTemplate,DrawerHost}`, `overlays/GlobalOverlays`, `modal/*` | `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`, `react`, `react-redux` (`formik` optional for `ModalFormError`) |
| `autocomplete/AutocompleteServerSide` | `@mui/material`, `@reduxjs/toolkit`, `react` (`formik` optional) |

---

## Usage Examples

### Subpath imports (tree-shakeable, compatible with `no-barrel-files`)

```ts
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import formatCurrency from '@tsepulvedacaroca01/react-utils/number/formatCurrency';
import validateRut from '@tsepulvedacaroca01/react-utils/rut/validateRut';
import createTranslator from '@tsepulvedacaroca01/react-utils/i18n/createTranslator';

import createAxiosBaseQuery from '@tsepulvedacaroca01/redux-kit/base-query/createAxiosBaseQuery';
import { reducerModal, actionsModal } from '@tsepulvedacaroca01/redux-kit/reducers/modal/slice';
import { PermissionsProvider } from '@tsepulvedacaroca01/redux-kit/permissions/PermissionsContext';
import PermissionGate from '@tsepulvedacaroca01/redux-kit/permissions/PermissionGate';
```

### Frontend Guardrails CLI

```bash
pnpm exec rg-check-colors --base=origin/main --strict
pnpm exec rg-check-assets --public-dir=public --dirs=src --budget-kb=150
pnpm exec rg-check-performance --dirs=src
pnpm exec rg-check-back-links --dirs=src
pnpm exec rg-e2e-shards 1/4 --e2e-dir=e2e --specs-dir=e2e/specs
```

---

## Local Development, Verification & Releases

Requirements: Node.js `>= 20` (CI runs Node 24) and `pnpm` `>= 10`.

```bash
pnpm install
pnpm typecheck
pnpm build
node scripts/verify-exports.mjs --built
pnpm test
```

### Cutting a Release (Automated Dual-Channel Publish)

1. Bump root and all 5 workspace packages in lockstep:
   ```bash
   node scripts/bump-version.mjs 0.2.0
   ```
2. Verify locally (`pnpm typecheck && pnpm build && node scripts/verify-exports.mjs --built && pnpm test`).
3. Commit, tag, and push:
   ```bash
   git add package.json packages/*/package.json
   git commit -m "chore: release v0.2.0"
   git tag v0.2.0
   git push origin main --tags
   ```
4. GitHub Actions (`.github/workflows/publish.yml`) automatically verifies all packages, publishes any new versions to **GitHub Packages**, packs deterministic `<short-name>-<version>.tgz` tarballs, and creates/updates the public **GitHub Release** `v0.2.0`. You can also trigger or re-upload tarballs manually via `workflow_dispatch`.

### Docker Development Runner

```bash
docker compose -f docker-compose.dev.yml build
docker compose -f docker-compose.dev.yml up --abort-on-container-exit
```

---

## Documentation

- [Library Context & Governance](./docs/00-contexto-libreria.md)
- [Internal Architecture & Package Map](./docs/01-arquitectura-interna.md)
- [Known Debt & Future Extraction Queue](./docs/debt.md)
