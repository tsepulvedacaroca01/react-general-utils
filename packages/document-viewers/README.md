# `@tsepulvedacaroca01/document-viewers`

Visores de documentos perezosos y seguros para SSR en **React 19 + Material UI v9**, con `ViewerErrorBoundary`, barra de búsqueda integrada, reporte de progreso y detección automática por extensión.

## Visores incluidos

- **`DocumentViewer` (`./document-viewer/DocumentViewer`):** enrutador unificado que detecta el tipo de archivo mediante `getPreviewKind` y monta el visor correspondiente bajo demanda.
- **`PDFViewer` (`./pdf-viewer/PDFViewer`):** basado en `react-pdf` + `pdfjs-dist` (peers opcionales) con páginas lazy (`IntersectionObserver`), tabla de contenidos, búsqueda de texto con resaltado y atajos de teclado (`Ctrl+F`, `+`, `-`, `0`, `Home`, `End`, `F3`).
- **`DocxViewer` (`./docx-viewer/DocxViewer`):** basado en `docx-preview` (peer opcional) con zoom persistido y búsqueda mediante CSS Custom Highlight API.
- **`ExcelViewer` (`./excel-viewer/ExcelViewer`):** basado en `@e965/xlsx` (peer opcional) con pestañas por hoja, filtro de filas insensible a tildes y renderizado incremental por bloques.
- **`ImageViewer` (`./image-viewer/ImageViewer`):** zoom progresivo y ajuste automático al contenedor.
- **`TextViewer` (`./text-viewer/TextViewer`):** detección UTF-8 / Latin-1 y numeración de líneas.

## Uso por subruta

```tsx
import DocumentViewer from '@tsepulvedacaroca01/document-viewers/document-viewer/DocumentViewer';
import getPreviewKind from '@tsepulvedacaroca01/document-viewers/document-viewer/previewKind';
```
