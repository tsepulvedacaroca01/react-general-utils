# 00 — Contexto de la librería

## Por qué existe este repositorio

`react-general-utils` es el equivalente frontend de `django-general-utils`: un monorepo **instalable** que concentra utilidades transversales, guardrails de calidad y kits de UI/estado para múltiples aplicaciones React y Next.js, evitando copiar y divergir helpers entre repositorios.

A diferencia de una aplicación consumidora:
- **No contiene lógica de negocio ni copy de productos específicos.**
- **No acopla utilidades puras a frameworks** (`react-utils` no importa Next.js, Material UI ni Redux).
- **Cada paquete declara un contrato de compatibilidad explícito** mediante `exports`, `typesVersions` y `peerDependencies`.

---

## Gobernanza de `peerDependencies`

En el ecosistema JavaScript/React, instalar dos copias de librerías con estado o contexto global (`react`, `@mui/material`, `@reduxjs/toolkit`, `dayjs`, `yup`) provoca errores sutiles de runtime, bundles duplicados y desajustes de locale/tema.

Reglas del monorepo:
1. **`@tsepulvedacaroca01/react-utils`**:
   - Declara `dayjs`, `yup`, `jose`, `axios` y `lodash` como `peerDependencies` **opcionales** (`peerDependenciesMeta.<pkg>.optional = true`).
   - Los módulos que no usan esos peers no los importan; un consumidor que solo usa `string/*`, `number/*`, `rut/validateRut` o `i18n/createTranslator` no necesita instalar ninguno de ellos.
   - `dayjs` no configura locales globalmente dentro de la librería: cada aplicación consumidora importa e inicializa el locale (`dayjs/locale/es`, etc.) una sola vez en su entrypoint.
2. **`@tsepulvedacaroca01/frontend-guardrails`**:
   - **Cero dependencias de runtime** (solo módulos estándar `node:*`). Funciona directamente en CI y local con Node `>= 20`.
3. **Kits de Fase 2/3 (`mui-kit`, `redux-kit`, `document-viewers`)**:
   - Declaran rangos compatibles de `react`, `@mui/*`, `@reduxjs/toolkit`, `pdfjs-dist`, etc., únicamente como `peerDependencies`. Ningún consumidor debe subir una versión mayor antes de validar compatibilidad en el kit correspondiente.

---

## Reglas de Subpath Exports, `typesVersions` y `no-barrel-files`

Los consumidores aplican reglas estrictas de rendimiento y tree-shaking (`eslint-plugin-no-barrel-files`, bundles Next.js pequeños):

1. **Sin barrel file raíz (`index.ts`):** los módulos se importan por ruta explícita:
   ```ts
   import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
   import { maskRutInput } from '@tsepulvedacaroca01/react-utils/rut/rutMask';
   ```
2. **Salida dual ESM + CJS + `.d.ts`:** `tsup` genera `.js` (ESM), `.cjs` (CJS), `.d.ts` y `.d.cts` preservando la estructura por módulo.
3. **`"sideEffects": false`:** habilita tree-shaking agresivo en Webpack, Turbopack, Vite y Rollup.
4. **`typesVersions` sincronizado con `exports`:** algunos proyectos consumidores aún compilan con `"moduleResolution": "node"` en TypeScript; mantener `typesVersions` asegura resolución de tipos sin exigir migración inmediata a `"bundler"` o `"nodenext"`.

---

## Estrategia de testing

- **`react-utils` (Jest + `ts-jest`):**
  - Entorno `node` por defecto (rápido y determinista).
  - `jest.globalSetup.cjs` fija `TZ=America/Santiago` (si no se pasó `TZ`) para exponer bugs de desfase local/UTC que pasarían inadvertidos en máquinas CI en UTC.
  - Los tests que interactúan con el DOM declaran `/** @jest-environment jsdom */` en la cabecera del archivo.
- **`frontend-guardrails` (`node --test`):**
  - Usa el test runner nativo de Node.js sin dependencias externas.
  - Cada suite crea workspaces temporales (`fs.mkdtempSync`) y limpia sus artefactos en bloques `finally`.

---

## Publicación y consumo

- Registro objetivo: **GitHub Packages** (`@tsepulvedacaroca01:registry=https://npm.pkg.github.com`).
- Flujo de actualización recomendado en consumidores:
  1. Mergear cambios con tests y build verdes en `main`.
  2. Publicar nueva versión semver del paquete afectado.
  3. Ejecutar `pnpm up "@tsepulvedacaroca01/*"` en cada proyecto consumidor y verificar `typecheck` + `test`.
