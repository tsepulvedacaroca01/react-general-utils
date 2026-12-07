# `@tsepulvedacaroca01/react-utils`

Pure, tree-shakeable TypeScript utilities shipped with dual ESM/CJS outputs, `.d.ts` declarations, explicit subpath exports, and `typesVersions` (no barrel files, `"sideEffects": false`).

## Usage

Import directly from module subpaths:

```ts
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import validateRut from '@tsepulvedacaroca01/react-utils/rut/validateRut';
import createTranslator from '@tsepulvedacaroca01/react-utils/i18n/createTranslator';
import { applyColumnPreferences } from '@tsepulvedacaroca01/react-utils/tables/columnPreferences';
```

## Optional Peer Dependencies

- `dayjs` — required only if importing `date-format/*`
- `yup` — required only if importing `rut/rutSchema`
- `axios`, `jose`, `lodash` — optional peers reserved for future/extended helpers
