'use client';

import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import type { TypographyProps } from '@mui/material/Typography';
import Typography from '@mui/material/Typography';
import React from 'react';

import { toSxColor } from '../theme/typographyColor';

export type ClampedTextLabels = {
  expand?: string;
  collapse?: string;
};

export type ClampedTextProps = {
  /** Texto completo (se muestra íntegro al expandir). */
  text: string | null | undefined;
  /** Cantidad de líneas visibles antes del corte (por defecto `2`). */
  lines?: number;
  variant?: TypographyProps['variant'];
  /** Ruta de tema (`text.secondary`), nombre MUI (`error`) o color CSS. */
  color?: string;
  /** Elemento semántico opcional (`h1`, `p`, `span`, etc.). */
  component?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  /** Texto mostrado cuando no hay contenido. */
  placeholder?: string;
  labels?: ClampedTextLabels;
  sx?: SxProps<Theme>;
};

/**
 * Recorta texto largo a N líneas y muestra el botón «Ver más» / «Ver menos» únicamente
 * cuando el contenido realmente excede el contenedor (medido con `ResizeObserver`).
 */
function ClampedText({
  text,
  lines = 2,
  variant = 'body2',
  color,
  component,
  placeholder = '—',
  labels,
  sx,
}: ClampedTextProps) {
  const [expanded, setExpanded] = React.useState(false);
  const [isTruncated, setIsTruncated] = React.useState(false);
  const textRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return () => {};

    const checkTruncation = () => setIsTruncated(el.scrollHeight > el.clientHeight + 1);
    checkTruncation();

    if (typeof ResizeObserver === 'undefined') return () => {};

    const observer = new ResizeObserver(checkTruncation);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, text, lines]);

  if (!text) {
    return (
      <Typography variant={variant} sx={{ color: 'text.secondary' }}>
        {placeholder}
      </Typography>
    );
  }

  const expandLabel = labels?.expand ?? 'Ver más';
  const collapseLabel = labels?.collapse ?? 'Ver menos';

  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        ref={textRef}
        variant={variant}
        {...(component ? { component } : {})}
        title={isTruncated && !expanded ? text : undefined}
        sx={[
          { color: toSxColor(color) },
          expanded
            ? { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }
            : {
                display: '-webkit-box',
                WebkitLineClamp: lines,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                overflowWrap: 'anywhere',
              },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {text}
      </Typography>
      {(isTruncated || expanded) && (
        <Typography
          component="button"
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          variant="caption"
          sx={{
            display: 'block',
            mt: 0.25,
            p: 0,
            border: 0,
            bgcolor: 'transparent',
            color: 'primary.main',
            fontWeight: 600,
            cursor: 'pointer',
            '&:hover': { textDecoration: 'underline' },
          }}
        >
          {expanded ? collapseLabel : expandLabel}
        </Typography>
      )}
    </Box>
  );
}

export default ClampedText;
