# AGENTS.md — `react-general-utils`

> **Regla de tamaño:** mantener este archivo **< 10 KB** (nunca superar 24 KB). No agregar `@`-imports hacia `docs/`.

---

## 1. Perfiles de arquitectura activos

Este repositorio sigue las convenciones de librería frontend:
- **Perfil principal:** `react-library` *(gobernanza de `peerDependencies` sobre consumidores, subpath exports sin barrel files, compatibilidad dual ESM/CJS + `typesVersions`, `sideEffects: false`, tests aislados en Node/jsdom y validación en consumidores antes de publicar)*
- **Complementario:** `react-next-core` *(**solo** estilo TypeScript estricto, imports sin barrels, git/commits y actualización de dependencias — las reglas de páginas Next.js, rutas API o stores de negocio de proyectos consumidores NO aplican aquí)*

---

## 2. Identidad de la librería

- **Propósito:** Monorepo público (`tsepulvedacaroca01/react-general-utils`, scope `@tsepulvedacaroca01/*`) con utilidades TypeScript/React reutilizables, guardrails de frontend zero-dependency y kits UI/estado compartidos entre aplicaciones React/Next.js.
- **Gestor de paquetes:** `pnpm` workspaces (`pnpm-workspace.yaml`).
- **Rango de soporte:** `Node >= 20`, `TypeScript >= 5.5` (estricto), salida dual **ESM + CJS + `.d.ts`** vía `tsup`.
- **Rama base:** `main`.
- **Paquetes del monorepo:**
  - `packages/react-utils` (`@tsepulvedacaroca01/react-utils`) — Fase 1 (implementado y testeado): utilidades puras TS/DOM/RUT/i18n/tablas/tours.
  - `packages/frontend-guardrails` (`@tsepulvedacaroca01/frontend-guardrails`) — Fase 1 (implementado y testeado): scripts CLI y APIs Node zero-dep (`check-colors`, `check-performance`, `check-assets`, `check-back-links`, `e2e-shards`).
  - `packages/mui-kit` (`@tsepulvedacaroca01/mui-kit`) — Fase 2 (scaffold): tema, modo oscuro, contraste, inputs y utilidades MUI.
  - `packages/redux-kit` (`@tsepulvedacaroca01/redux-kit`) — Fase 2/3 (scaffold): slices de overlays, HOCs/hooks solo-acciones.
  - `packages/document-viewers` (`@tsepulvedacaroca01/document-viewers`) — Fase 2 (scaffold): visores lazy de PDF/DOCX/XLSX/imágenes.

---

## 3. Gobernanza de versiones y `peerDependencies`

- **Sin duplicación de runtime:** `react`, `react-dom`, `@mui/*`, `@reduxjs/toolkit`, `dayjs`, `yup`, `lodash`, `jose`, `axios` se declaran como `peerDependencies` (y `peerDependenciesMeta.*.optional = true` en `react-utils`), nunca como `dependencies` directas cuando pueden coexistir con la versión del consumidor.
- **Subpath exports obligatorios (sin barrel files):** cada módulo público de `react-utils` se expone por subpath explícito (`@tsepulvedacaroca01/react-utils/rut/validateRut`) en `package.json#exports` **y** `package.json#typesVersions` (para consumidores con `moduleResolution: "node"`). Esto mantiene compatibilidad estricta con `eslint-plugin-no-barrel-files` y tree-shaking (`"sideEffects": false`).
- **Publicación y propagación:** los paquetes se publican en GitHub Packages bajo `@tsepulvedacaroca01/*` (`.npmrc`). Los consumidores actualizan con `pnpm up "@tsepulvedacaroca01/*"`.

---

## 4. Comandos frecuentes (host y Docker)

```bash
# Instalar dependencias en el workspace
pnpm install

# Verificación completa del monorepo
pnpm typecheck
pnpm build
pnpm test

# Tests puntuales por paquete
pnpm --filter @tsepulvedacaroca01/react-utils test
pnpm --filter @tsepulvedacaroca01/frontend-guardrails test

# Cobertura de react-utils
pnpm --filter @tsepulvedacaroca01/react-utils test:coverage

# Entorno Docker (Node 24 Alpine, equivalente a django-general-utils)
docker compose -f docker-compose.dev.yml build
docker compose -f docker-compose.dev.yml up --abort-on-container-exit
```

---

## 5. Reglas de tests

- **`@tsepulvedacaroca01/react-utils`:** Jest + `ts-jest` en entorno `node` por defecto.
  - Zona horaria fija `America/Santiago` vía `jest.globalSetup.cjs` (salvo que `TZ` esté definido en el entorno) para detectar errores local-vs-UTC en fechas.
  - Solo los specs que realmente usan DOM (`copyText.spec.ts`, `isShortcutBlocked.spec.ts`, etc.) optan por `/** @jest-environment jsdom */`.
- **`@tsepulvedacaroca01/frontend-guardrails`:** `node --test` nativo de Node.js, cero dependencias externas; cada script se prueba sobre directorios temporales descartables (`fs.mkdtempSync`).

---

## 6. Restricciones críticas

- **Repositorio público — privacidad estricta:** PROHIBIDO incluir nombres de clientes, proyectos privados, dominios reales, URLs internas ni jerga de negocio específica en código, JSDoc, fixtures de test o documentación.
- **Sin acoplamiento de frameworks en `react-utils`:** ningún módulo de `react-utils` puede importar `next/*`, `@mui/*`, `react-redux` ni React en runtime. Los helpers de eventos usan tipos estructurales (`ModifierClickEvent`).
- **Sin barrel files raíz:** no crear `src/index.ts` que re-exporte toda la librería; los consumidores importan siempre por subpath.
- **Compatibilidad de subpaths al agregar módulos:** todo archivo nuevo en `packages/react-utils/src/<dir>/<name>.ts` debe registrarse en `package.json#exports` y `package.json#typesVersions` y contar con su spec `*.spec.ts`.

---

## 7. Mapa de documentación (lectura dirigida)

| Necesitas entender o modificar... | Leer |
|---|---|
| Propósito de la librería, gobierno de `peerDependencies`, subpath exports y testing | `docs/00-contexto-libreria.md` |
| Arquitectura de los 5 paquetes y roadmap de Fases 2 y 3 | `docs/01-arquitectura-interna.md` |
| Deuda conocida, alineación MUI v7→v9 y cola de desacoplamiento | `docs/debt.md` |
