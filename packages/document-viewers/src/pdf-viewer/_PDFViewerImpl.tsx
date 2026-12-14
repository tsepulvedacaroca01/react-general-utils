'use client';

import 'react-pdf/dist/Page/TextLayer.css';

import Box from '@mui/material/Box';
import type { Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import React from 'react';
import type { DocumentProps, PageProps } from 'react-pdf';
import { Document, pdfjs } from 'react-pdf';

import {
  highlightTintColor,
  usePersistedViewerPreference,
} from '../document-viewer/_viewerHelpers';
import type { FileIssue } from '../document-viewer/fileIssues';
import ViewerErrorState from '../document-viewer/ViewerErrorState';
import ViewerFrame, { VIEWER_SCROLL_SX } from '../document-viewer/ViewerFrame';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';
import type { PageSize } from './LazyPage';
import LazyPage from './LazyPage';
import describePdfError, { getPdfFileIssue } from './pdfErrors';
import type { OutlineEntry } from './pdfOutlineUtils';
import { loadOutline, resolveOutlinePage } from './pdfOutlineUtils';
import PdfOutline from './PdfOutline';
import PdfToolbar from './PdfToolbar';
import scrollToPage, { prefersReducedMotion } from './scrollToPage';
import usePdfSearch, { locateOccurrence } from './usePdfSearch';

const NO_PAGE_PROPS = {};
const ZOOM_STEP = 0.15;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2.5;
const FIT_MAX = 1.6;
const FIT_GUTTER = 28;
const DEFAULT_PAGE_SIZE: PageSize = { width: 595, height: 842 };

const PDF_OPTIONS: DocumentProps['options'] = {
  disableAutoFetch: true,
};

type ZoomPreference = 'fit' | number;

function parseZoom(raw: string): ZoomPreference | null {
  if (raw === 'fit') return 'fit';

  const value = Number(raw);

  return Number.isFinite(value) && value >= ZOOM_MIN && value <= ZOOM_MAX ? value : null;
}

function findCurrentPage(container: HTMLElement): number {
  const nodes = container.querySelectorAll<HTMLElement>('[data-lazy-page]');
  if (nodes.length === 0) return 1;

  const line = container.getBoundingClientRect().top + container.clientHeight * 0.3;
  let low = 0;
  let high = nodes.length - 1;

  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (nodes[middle].getBoundingClientRect().top <= line) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }

  return Number(nodes[low].dataset['lazyPage']);
}

export type PDFViewerProps = {
  height?: string;
  pageProps?: Omit<PageProps, 'pageNumber'>;
  showDownload?: boolean;
  /** Panel lateral opcional junto al visor PDF. */
  sidePanel?: React.ReactNode;
  /** Solicitud externa de salto a página (cambiar `key` permite repetir la misma página). */
  pageRequest?: { page: number; key: number };
  /** Ruta personalizada del worker de pdf.js (si la app sirve el worker desde otra URL). */
  workerSrc?: string;
  /** Mensajes personalizados por tipo de fallo al obtener el documento. */
  fileIssueMessages?: Partial<Record<FileIssue, string>>;
} & Omit<DocumentProps, 'onLoadSuccess'>;

function PDFViewerImpl({
  height,
  noData = <ViewerErrorState kind="pdf" message="No hay ningún archivo para mostrar." />,
  pageProps = NO_PAGE_PROPS,
  showDownload = false,
  sidePanel,
  pageRequest,
  workerSrc,
  fileIssueMessages,
  ...props
}: PDFViewerProps): React.ReactElement {
  React.useMemo(() => {
    if (workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
    } else if (!pdfjs.GlobalWorkerOptions.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    }
  }, [workerSrc]);

  const [pdf, setPdf] = React.useState<PDFDocumentProxy | null>(null);
  const [currentNumPages, setCurrentNumPages] = React.useState(0);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [loadIssue, setLoadIssue] = React.useState<FileIssue | null>(null);
  const [progress, setProgress] = React.useState<{ loaded: number; total: number | null }>({
    loaded: 0,
    total: null,
  });
  const [firstPageSize, setFirstPageSize] = React.useState<PageSize>(DEFAULT_PAGE_SIZE);
  const [attempt, setAttempt] = React.useState(0);

  const [zoom, setZoom] = usePersistedViewerPreference<ZoomPreference>(
    'viewer:pdf-zoom',
    'fit',
    parseZoom,
  );
  const [containerWidth, setContainerWidth] = React.useState(0);
  const [currentPage, setCurrentPage] = React.useState(1);

  const [outline, setOutline] = React.useState<OutlineEntry[]>([]);
  const [isOutlineOpen, setIsOutlineOpen] = React.useState(false);

  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [searchIndex, setSearchIndex] = React.useState(0);
  const search = usePdfSearch(pdf, isSearchOpen ? query : '');

  const rootRef = React.useRef<HTMLDivElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const appliedRequestKey = React.useRef<number | null>(null);

  const downloadUrl = typeof props.file === 'string' ? props.file : undefined;
  const hasError = loadError !== null;
  const isDisabled = hasError || currentNumPages === 0;

  const fitScale =
    containerWidth > 0
      ? Math.min(
          FIT_MAX,
          Math.max(ZOOM_MIN, (containerWidth - FIT_GUTTER) / firstPageSize.width),
        )
      : 1;
  const scale = zoom === 'fit' ? fitScale : zoom;

  React.useEffect(() => {
    const node = scrollRef.current;
    if (!node || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(([entry]) => {
      if (entry) setContainerWidth(entry.contentRect.width);
    });

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const node = scrollRef.current;
    let frame = 0;

    const handleScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (node) setCurrentPage(findCurrentPage(node));
      });
    };

    if (node) {
      node.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      if (node) node.removeEventListener('scroll', handleScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const goToPage = React.useCallback((page: number) => {
    if (scrollRef.current) void scrollToPage(scrollRef.current, page);
  }, []);

  React.useEffect(() => {
    if (
      pageRequest &&
      appliedRequestKey.current !== pageRequest.key &&
      currentNumPages >= pageRequest.page
    ) {
      appliedRequestKey.current = pageRequest.key;
      goToPage(pageRequest.page);
    }
  }, [pageRequest, currentNumPages, goToPage]);

  const handleLoadSuccess: NonNullable<DocumentProps['onLoadSuccess']> = (loadedPdf) => {
    const proxy = loadedPdf as unknown as PDFDocumentProxy;
    setPdf(proxy);
    setCurrentNumPages(proxy.numPages);
    setLoadError(null);
    setCurrentPage(1);

    void proxy.getPage(1).then((page) => {
      const viewport = page.getViewport({ scale: 1 });
      setFirstPageSize({ width: viewport.width, height: viewport.height });
    });

    void loadOutline(proxy)
      .then(setOutline)
      .catch(() => setOutline([]));
  };

  const handleLoadError = (error: Error) => {
    setLoadError(describePdfError(error, fileIssueMessages));
    setLoadIssue(getPdfFileIssue(error));
    setCurrentNumPages(0);
    setPdf(null);
  };

  const handleRetry = () => {
    setLoadError(null);
    setLoadIssue(null);
    setProgress({ loaded: 0, total: null });
    setPdf(null);
    setOutline([]);
    setAttempt((current) => current + 1);
  };

  const zoomBy = (delta: number) => {
    setZoom(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round((scale + delta) * 100) / 100)));
  };

  const handleOutlineSelect = (entry: OutlineEntry) => {
    if (!pdf) return;

    void resolveOutlinePage(pdf, entry.dest)
      .then((page) => {
        if (page) goToPage(page);
      })
      .catch(() => undefined);
  };

  const stepSearch = (direction: 1 | -1) => {
    if (search.total === 0) return;

    const next = (searchIndex + direction + search.total) % search.total;
    setSearchIndex(next);

    const hit = locateOccurrence(search.pages, next);
    const container = scrollRef.current;
    if (!hit || !container) return;

    void scrollToPage(container, hit.page).then((pageNode) => {
      let tries = 0;
      const reveal = () => {
        const marks = pageNode?.querySelectorAll<HTMLElement>('mark');
        const mark = marks?.[Math.min(hit.indexInPage, (marks?.length ?? 1) - 1)];

        if (mark) {
          mark.scrollIntoView({
            block: 'center',
            inline: 'nearest',
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          });
        } else if (tries < 15) {
          tries += 1;
          setTimeout(reveal, 120);
        }
      };
      reveal();
    });
  };

  const toggleSearch = () => {
    setIsSearchOpen((open) => !open);
    setSearchIndex(0);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setSearchIndex(0);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const isEditing =
      event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      setIsSearchOpen(true);
      return;
    }

    if (isEditing || isDisabled || event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === '+' || event.key === '=') zoomBy(ZOOM_STEP);
    else if (event.key === '-') zoomBy(-ZOOM_STEP);
    else if (event.key === '0') setZoom('fit');
    else if (event.key === 'Home') goToPage(1);
    else if (event.key === 'End') goToPage(currentNumPages);
    else if (event.key === 'F3') {
      event.preventDefault();
      stepSearch(event.shiftKey ? -1 : 1);
    } else return;

    event.preventDefault();
  };

  let statusText = 'Cargando…';
  if (hasError) {
    statusText = 'Error al cargar el PDF';
  } else if (currentNumPages > 0) {
    statusText = `${formatNumber(currentNumPages)} página${currentNumPages !== 1 ? 's' : ''}`;
  }

  return (
    <ViewerFrame height={height} sidePanel={sidePanel}>
      <Box
        ref={rootRef}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
          outline: 'none',
        }}
      >
        <PdfToolbar
          statusText={statusText}
          hasError={hasError}
          disabled={isDisabled}
          currentPage={currentPage}
          pageCount={currentNumPages}
          onGoToPage={goToPage}
          scale={scale}
          isFit={zoom === 'fit'}
          canZoomIn={scale < ZOOM_MAX}
          canZoomOut={scale > ZOOM_MIN}
          onZoomIn={() => zoomBy(ZOOM_STEP)}
          onZoomOut={() => zoomBy(-ZOOM_STEP)}
          onFit={() => setZoom('fit')}
          hasOutline={outline.length > 0}
          isOutlineOpen={isOutlineOpen}
          onToggleOutline={() => setIsOutlineOpen((open) => !open)}
          isSearchOpen={isSearchOpen}
          onToggleSearch={toggleSearch}
          query={query}
          onQueryChange={handleQueryChange}
          search={search}
          searchIndex={searchIndex}
          onSearchStep={stepSearch}
          downloadUrl={showDownload ? downloadUrl : undefined}
        />

        <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {isOutlineOpen && outline.length > 0 && (
            <PdfOutline entries={outline} onSelect={handleOutlineSelect} />
          )}

          <Box
            ref={scrollRef}
            sx={{
              flex: 1,
              minWidth: 0,
              overflow: 'auto',
              bgcolor: hasError
                ? (theme) => alpha(theme.palette.error.main, 0.05)
                : 'action.selected',
              py: 2,
              px: 1,
              ...VIEWER_SCROLL_SX,
              '& .react-pdf__Page__textContent mark': {
                bgcolor: (t: Theme) => highlightTintColor(t, '#ffd500', 0.5),
                color: 'transparent',
                borderRadius: '2px',
              },
            }}
          >
            {hasError && (
              <ViewerErrorState
                kind="pdf"
                message={loadError}
                issue={loadIssue}
                onRetry={handleRetry}
                downloadUrl={downloadUrl}
              />
            )}

            <Document
              key={attempt}
              suspense={false}
              options={PDF_OPTIONS}
              onLoadSuccess={handleLoadSuccess}
              onLoadError={handleLoadError}
              onSourceError={handleLoadError}
              onLoadProgress={({ loaded, total }) =>
                setProgress({ loaded, total: total || null })
              }
              onPassword={() =>
                handleLoadError(Object.assign(new Error('password'), { name: 'PasswordException' }))
              }
              noData={noData}
              error={<span />}
              loading={
                <ViewerLoadingState
                  kind="pdf"
                  stage="Descargando el archivo"
                  loaded={progress.loaded}
                  total={progress.total}
                  downloadUrl={downloadUrl}
                />
              }
              {...props}
            >
              {!hasError &&
                Array.from({ length: currentNumPages }, (_, index) => (
                  <LazyPage
                    key={`page_${index + 1}`}
                    pageNumber={index + 1}
                    scale={scale}
                    pageProps={pageProps}
                    fallbackSize={firstPageSize}
                    highlightQuery={isSearchOpen ? query : ''}
                  />
                ))}
            </Document>
          </Box>
        </Box>
      </Box>
    </ViewerFrame>
  );
}

export default PDFViewerImpl;
