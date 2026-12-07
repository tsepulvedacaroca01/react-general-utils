'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { highlightAsHtml } from '@tsepulvedacaroca01/react-utils/string/findTextMatches';
import React from 'react';
import type { PageProps } from 'react-pdf';
import { Page } from 'react-pdf';

export type PageSize = { width: number; height: number };

export type LazyPageProps = {
  pageNumber: number;
  scale: number;
  pageProps: Omit<PageProps, 'pageNumber'>;
  fallbackSize: PageSize;
  highlightQuery?: string;
};

const RENDER_MARGIN = '1200px 0px';

/** Renderiza páginas de PDF solo cuando se acercan al viewport para mantener memoria acotada. */
function LazyPage({
  pageNumber,
  scale,
  pageProps,
  fallbackSize,
  highlightQuery = '',
}: LazyPageProps): React.ReactElement {
  const ref = React.useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = React.useState(pageNumber <= 2);
  const [measured, setMeasured] = React.useState<PageSize | null>(null);

  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setIsNear(entry.isIntersecting);
      },
      { rootMargin: RENDER_MARGIN, threshold: 0 },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const query = highlightQuery.trim();
  const customTextRenderer = React.useMemo(
    () =>
      query.length >= 2
        ? ({ str }: { str: string }) => highlightAsHtml(str, query)
        : undefined,
    [query],
  );

  const base = measured ?? fallbackSize;
  const width = Math.round(base.width * scale);
  const height = Math.round(base.height * scale);

  return (
    <Box ref={ref} data-lazy-page={pageNumber} sx={{ mb: 2 }}>
      <Box
        sx={{
          boxShadow: 4,
          borderRadius: 1,
          overflow: 'hidden',
          lineHeight: 0,
          width: 'fit-content',
          mx: 'auto',
        }}
      >
        {isNear ? (
          <Page
            pageNumber={pageNumber}
            renderAnnotationLayer={false}
            renderTextLayer
            customTextRenderer={customTextRenderer}
            scale={scale}
            onLoadSuccess={(page) =>
              setMeasured({ width: page.originalWidth, height: page.originalHeight })
            }
            loading={
              <Skeleton variant="rectangular" width={width} height={height} sx={{ borderRadius: 1 }} />
            }
            error={
              <Box
                sx={{
                  width,
                  height: Math.min(height, 160),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'background.paper',
                  color: 'text.secondary',
                  lineHeight: 1.4,
                  fontSize: '0.8rem',
                  textAlign: 'center',
                  px: 2,
                }}
              >
                No se pudo mostrar la página {pageNumber}.
              </Box>
            }
            {...pageProps}
          />
        ) : (
          <Box
            sx={{
              width,
              height,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'background.paper',
              color: 'text.secondary',
              fontSize: '0.8rem',
              lineHeight: 1.4,
            }}
          >
            Página {pageNumber}
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default LazyPage;
