# 01 — Arquitectura interna y mapa de paquetes

## Visión general del monorepo

```text
react-general-utils/
├── packages/
│   ├── react-utils/          # Utilidades puras TS/DOM/RUT/i18n/tablas/tours (dual ESM+CJS+dts)
│   ├── frontend-guardrails/  # Guardrails Node zero-dep (CLI + API programática)
│   ├── mui-kit/              # Tema MUI v9, modo oscuro, contraste WCAG y primitivas UI
│   ├── redux-kit/            # RTK Query Axios factory, slices genéricos, overlays, permisos y modales
│   └── document-viewers/     # Visores lazy PDF / DOCX / XLSX / imágenes aislados por subpath
├── scripts/
│   ├── bump-version.mjs      # Sincronización de versiones SemVer en bloque (raíz + 5 paquetes)
│   └── verify-exports.mjs    # Verificación 1:1 de subpath exports vs artefactos en dist/
├── docker/dev/Dockerfile
├── docker-compose.dev.yml
└── .github/workflows/
    ├── ci.yml                # typecheck + build + verify-exports + test
    └── publish.yml           # Publicación dual: GitHub Packages + tarballs .tgz en GitHub Releases
```

---

## Paquetes implementados

### 1. `@tsepulvedacaroca01/react-utils`

Módulos organizados por dominio técnico puro (cero acoplamiento a Next.js, MUI o Redux):

| Dominio | Módulos | Peers opcionales |
|---|---|---|
| `types` | `Query` (`FieldSelector`, `PickFromSchema`) | — |
| `date-format` | `date`, `dateFormatShort`, `dateTime`, `dateTimeShort`, `time` | `dayjs` |
| `number` | `formatNumber`, `formatCurrency`, `formatCompactAmount`, `formatBytes`, `formatPercent`, `formatSignedPercent`, `formatDuration`, `formatElapsedSeconds`, `relativeDifference`, `describePeriodChange`, `roundDecimals`, `amountRangeSteps` | — |
| `string` | `capitalize`, `decodeHtmlEntities`, `findTextMatches`, `foldText`, `getInitials`, `isValidSlug`, `replaceAll`, `slugify`, `truncateString`, `uuidv4` | — |
| `rut` | `validateRut`, `formatRut`, `rutMask`, `rutError`, `rutSchema` | `yup` (solo `rutSchema`) |
| `dom` | `animateScroll`, `copyText`, `countItemsThatFit`, `isElementTruncated`, `isShortcutBlocked`, `tooltipAnchorRect` | — |
| `objects` | `getValueFromString`, `setValueFromString`, `queryToString`, `objectPath` (`getIn`, `setIn`) | — |
| `formik` | `cleanDeepEmptyValues` | — |
| `errors` | `getFirstFieldErrorMessage` | — |
| `generics` | `getATimeAgoText` | — |
| `math` | `randomInteger` | — |
| `i18n` | `createTranslator` (micro-i18n zero-dep) | — |
| `tables` | `columnPreferences` (`applyColumnPreferences`, `toColumnPreferences`, `parseColumnPreferences`) | — |
| `tours` | `types`, `getTourStatus`, `selectTourSteps`, `tourTarget` | — |
| `url` | `getSafeRedirectPath`, `opensInNewTab`, `prefixUrlKeys` | — |
| `role` | `diffPermissions`, `hasAdministratorRole` | — |

### 2. `@tsepulvedacaroca01/frontend-guardrails`

Scripts Node.js ESM (`>= 20`) sin dependencias externas, ejecutables tanto por CLI (`bin`) como importables por subpath:

| Script / CLI | Propósito |
|---|---|
| `check-colors.mjs` (`rg-check-colors`) | Detecta colores fijos (`#hex`, `rgb()`, `'white'`, `grey.N`) agregados en el diff git de `.tsx` que rompen modo oscuro. |
| `check-performance.mjs` (`rg-check-performance`) | Reglas estáticas de bundle/rendimiento en React/Next.js. |
| `check-assets.mjs` (`rg-check-assets`) | Verifica presupuesto de tamaño en `public/` y rutas de assets referenciadas en código. |
| `check-back-links.mjs` (`rg-check-back-links`) | Evita enlaces de retorno manuales fuera de un componente centralizado. |
| `e2e-shards.mjs` (`rg-e2e-shards`) | Particiona specs E2E de forma determinista para ejecución paralela en CI. |

### 3. `@tsepulvedacaroca01/mui-kit`

Helpers de tema, contraste WCAG, modo claro/oscuro persistido y primitivas MUI v9 con imports por ruta estrictos (`@mui/material/*`, `@mui/icons-material/*`) y `slots`/`slotProps`.

### 4. `@tsepulvedacaroca01/redux-kit`

Primitivas reutilizables de estado y red completamente desacopladas de cualquier `RootState` o lógica de dominio concreta:

| Dominio | Subpaths | Propósito |
|---|---|---|
| `api/types` | `requests`, `responses` | Contratos genéricos DRF (`PaginationType`, `PaginationOrderType`, `ParamsFilterType`, `FieldSelector`/`PickFromSchema`, `JWTPayloadType`, `WebSocketType`). |
| `base-query` | `createAxiosBaseQuery` | Fábrica RTK Query sobre Axios con hooks inyectables (`baseURL`, `refreshUrl`, `locale`, `getAccessToken`, `onUnauthorized`, `onForbiddenError`, `onHttpCall`, `axiosInstance`), serialización de `query`, `multipart/form-data` y decodificación de errores JSON dentro de respuestas `Blob`. |
| `utils` | `api`, `getStoreState`, `handleErrors`, `hasPendingQueries` | Normalización de paginación, lectura bajo demanda del store, extracción accionable de errores DRF y detección genérica de queries pendientes. |
| `reducers/modal` | `types`, `slice`, `ModalDirtyContext`, `ModalTemplate`, `DialogSkeleton`, `ModalHost` | Pila global de modales con hooks solo-acciones (`useModalActions`), soporte de cierre protegido (`isDirty`) y esqueleto de carga. |
| `reducers/drawer` | `types`, `slice`, `DrawerTemplate`, `DrawerHost` | Pila genérica de drawers (`left`/`right`/`top`/`bottom`) sin acoplamiento de negocio y hooks solo-acciones (`useDrawerActions`). |
| `reducers/wizard` | `types`, `slice` | Control multi-instancia de asistentes paso a paso (`initWizard`, `nextStep`, `backStep`, `setCurrentStep`, `removeWizard`). |
| `reducers/media-viewer` | `types`, `slice` | Estado agnóstico de visor individual y galería multimedia (sin dependencia de `next/image`). |
| `reducers/metric` | `types`, `slice` | Contadores y métricas genéricas clave-valor con metadatos opcionales (`setMetric`, `setMetrics`, `incrementMetric`, `decrementMetric`, `removeMetric`). |
| `reducers/tour` | `types`, `slice` | Estado global del tour guiado activo (`startTour`, `stopTour`, `selectActiveTourKey`). |
| `overlays` | `GlobalOverlays` | Punto de montaje unificado para `ModalHost` y `DrawerHost`. |
| `permissions` | `PermissionsContext`, `usePermissions`, `PermissionGate` | Control de acceso por permisos basado en contexto (`permissions`, `ready`, `isSuperuser`, modos `any`/`all`), sin acoplarse a ningún store concreto. |
| `modal` | `ConfirmModal`, `ModalHeader`, `ModalFooter`, `ModalForm`, `ModalFormError`, `useConfirmModal`, `useGuardedClose`, `submitModalMutation`, `applyReversibleAction`, `toConfirmResult` | Primitivas de modales, confirmación con `typeToConfirm`, cierre protegido ante cambios sin guardar y adaptadores de mutación desacoplados del sistema de toasts. |
| `autocomplete` | `AutocompleteServerSide` | Autocomplete paginado con búsqueda debounced, scroll infinito sobre RTK Query e integración opcional con Formik. |

### 5. `@tsepulvedacaroca01/document-viewers`

Visores con carga diferida para PDF, DOCX, planillas e imágenes, aislados por subpath para evitar arrastrar dependencias pesadas cuando solo se necesita un formato.

---

## Pipeline de compilación y publicación dual

- **Compilación (`tsup`):** cada paquete TypeScript compila sus entradas públicas explícitas en formato dual ESM (`.js`) + CJS (`.cjs`) + declaraciones (`.d.ts`) con `splitting: true`, `treeshake: true`, `sourcemap: true` y `sideEffects: false`. Todos los frameworks (`react`, `@mui/*`, `@reduxjs/toolkit`, `axios`, `formik`) quedan en `peerDependencies` y `external`.
- **Verificación de contratos:** `node scripts/verify-exports.mjs --built` valida en CI y antes de publicar que cada subpath declarado en `package.json#exports` exista en `dist/` (ESM, CJS y `.d.ts`).
- **Distribución en dos canales (`.github/workflows/publish.yml`):**
  1. **Canal A — GitHub Packages (`https://npm.pkg.github.com`):** publica los paquetes `@tsepulvedacaroca01/*` omitiendo versiones ya publicadas para idempotencia.
  2. **Canal B — GitHub Releases (`.tgz` públicos sin autenticación):** empaqueta cada paquete con nombre determinista `<short-name>-<version>.tgz` y los adjunta al release `v<version>`, permitiendo instalaciones zero-auth en Docker, Cloud Build y entornos CI sin secretos de registro.
