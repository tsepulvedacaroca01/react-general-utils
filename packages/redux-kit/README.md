# `@tsepulvedacaroca01/redux-kit`

Paquete tree-shakeable (ESM + CJS + `.d.ts`, `sideEffects: false`, sin barrel raíz) con primitivas reutilizables de Redux Toolkit, fábrica desacoplada de `baseQuery` sobre Axios, slices de overlays globales, sistema desacoplado de permisos, componentes de modales y autocomplete paginado en servidor.

## Módulos disponibles (subpath exports)

| Dominio | Subpaths |
|---|---|
| Tipos de API | `./api/types/requests`, `./api/types/responses` |
| RTK Query Axios | `./base-query/createAxiosBaseQuery` |
| Utilidades de store/API | `./utils/api`, `./utils/getStoreState`, `./utils/handleErrors`, `./utils/hasPendingQueries` |
| Modales (Redux) | `./reducers/modal/types`, `./reducers/modal/slice`, `./reducers/modal/ModalDirtyContext`, `./reducers/modal/ModalTemplate`, `./reducers/modal/DialogSkeleton`, `./reducers/modal/ModalHost` |
| Drawers (Redux) | `./reducers/drawer/types`, `./reducers/drawer/slice`, `./reducers/drawer/DrawerTemplate`, `./reducers/drawer/DrawerHost` |
| Otros slices | `./reducers/wizard/{types,slice}`, `./reducers/media-viewer/{types,slice}`, `./reducers/metric/{types,slice}`, `./reducers/tour/{types,slice}` |
| Overlays | `./overlays/GlobalOverlays` |
| Permisos | `./permissions/PermissionsContext`, `./permissions/usePermissions`, `./permissions/PermissionGate` |
| Primitivas de modal | `./modal/ConfirmModal`, `./modal/ModalHeader`, `./modal/ModalFooter`, `./modal/ModalForm`, `./modal/ModalFormError`, `./modal/useConfirmModal`, `./modal/useGuardedClose`, `./modal/submitModalMutation`, `./modal/applyReversibleAction`, `./modal/toConfirmResult` |
| Autocomplete | `./autocomplete/AutocompleteServerSide` |

## Ejemplo rápido

```ts
import createAxiosBaseQuery from '@tsepulvedacaroca01/redux-kit/base-query/createAxiosBaseQuery';
import { reducerModal, actionsModal } from '@tsepulvedacaroca01/redux-kit/reducers/modal/slice';
import { PermissionsProvider } from '@tsepulvedacaroca01/redux-kit/permissions/PermissionsContext';
import PermissionGate from '@tsepulvedacaroca01/redux-kit/permissions/PermissionGate';

const baseQuery = createAxiosBaseQuery({
  baseURL: 'https://api.example.com',
  locale: 'es-CL',
  getAccessToken: () => myTokenStore.getAccess(),
  onUnauthorized: async () => myAuthService.refreshAccessToken(),
  onForbiddenError: ({ data }) => myAppHandler.handleForbidden(data),
  onHttpCall: ({ method, url, status, durationMs }) => {
    myTelemetry.record(method, url, status, durationMs);
  },
});
```
