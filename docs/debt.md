# Deuda técnica y cola futura — `react-general-utils`

Este documento registra los ítems pendientes tras completar la implementación de los 5 paquetes del monorepo y el pipeline de publicación dual.

---

## 1. Gobernanza de versiones MUI en consumidores (v7 → v9)

- **Situación actual:** `@tsepulvedacaroca01/mui-kit` y los componentes UI de `@tsepulvedacaroca01/redux-kit` fijan `@mui/material >= 9.0.0` y `@mui/icons-material >= 9.0.0` (APIs `slots`/`slotProps`, `Button loading`, `Grid` v2).
- **Impacto:** aplicaciones consumidoras que aún permanezcan en MUI v7 deben completar su migración a MUI v9 antes de adoptar los subpaths con UI MUI (aunque sí pueden consumir los slices puros de `redux-kit`, `createAxiosBaseQuery`, `permissions/*`, `react-utils` y `frontend-guardrails`).

---

## 2. Cola de extracción futura (Categoría B)

Utilidades reutilizables candidatas a incorporarse en versiones menores posteriores una vez desacopladas de sus aplicaciones origen:

1. **Auth / JWT / sesiones:** verificación de JWT con `jose`, manejo de cookies de sesión, `singleFlight` para refresh concurrente y normalización de credenciales.
2. **Descargas y archivos:** `fetchWithProgress`, `saveBlob`, `getFileExtension`, manejo de previsualizaciones autenticadas.
3. **Navegación y memoria de scroll:** stack de navegación en sesión, `backLabel`, `scrollMemory`, `restoreScroll`, `glideElementToTop`.
4. **Reporte de errores cliente:** núcleo agnóstico de transporte (`breadcrumbs`, `rateLimit`, `sanitize`, `describeError`, `routePattern`).
5. **Hooks puros de React:** `useHydrated`, `useDebouncedSearchTerm`, `useDelayedFlag`, `useDismissible`, `useInView`, `usePersistedPreference`, `useUnsavedChangesGuard`, `useRowSelection`, `useColumnPreferences`.
6. **Utilidades de gráficos y calendario:** `buildIcsEvent`, `monthlySeries`, `calendarKey`, adaptación de paletas para modo oscuro.

---

## 3. Higiene de dependencias y detalles menores

- **`date-format/*` y locale de `dayjs`:** `date.ts`, `dateTime.ts`, `dateFormatShort.ts` y `dateTimeShort.ts` dependen del locale activo de `dayjs` configurado por la app consumidora. Evaluar en una versión menor aceptar un parámetro opcional `locale`.
- **`i18n/createTranslator`:** actualmente soporta interpolación `{{name}}` plana y claves punteadas (`a.b.c`). Si un consumidor requiere pluralización o fallback de idioma, extender preservando tamaño mínimo y cero dependencias.
- **`ModalFormError` y `AutocompleteServerSide` con `formik` opcional:** ambos módulos importan `FormikContext` desde el peer opcional `formik`. En consumidores que nunca instalen `formik`, solo deben evitar importar esos dos subpaths (el resto de `redux-kit` no toca `formik`).

---

## 4. Tooling pendiente

- **ESLint del monorepo:** agregar configuración flat (`eslint.config.mjs`) con `typescript-eslint`, `eslint-plugin-no-barrel-files` y `eslint-plugin-simple-import-sort` en la raíz para habilitar `pnpm lint` en CI.
- **Pruebas de integración en consumidores (dry-run):** automatizar en CI la instalación de los `.tgz` generados en un proyecto consumidor mínimo (CJS + ESM + TypeScript `moduleResolution: "bundler"` y `"node"`).
