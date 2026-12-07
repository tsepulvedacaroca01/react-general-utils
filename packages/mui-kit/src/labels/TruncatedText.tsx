'use client';

import MuiLink from '@mui/material/Link';
import type { SxProps, Theme } from '@mui/material/styles';
import type { TypographyProps } from '@mui/material/Typography';
import Typography from '@mui/material/Typography';
import truncateString from '@tsepulvedacaroca01/react-utils/string/truncateString';
import React from 'react';

import { toSxColor } from '../theme/typographyColor';
import Tooltip from '../tooltips/Tooltip';

export type TruncatedTextProps = {
  /** Texto completo mostrado en el tooltip cuando se trunca. */
  text: string | null | undefined;
  /** Tope duro de caracteres (el corte visual sigue también el ancho disponible). */
  maxChars?: number;
  variant?: TypographyProps['variant'];
  fontWeight?: number;
  /** Ruta de tema (`text.secondary`), nombre MUI (`error`) o color CSS. */
  color?: string;
  /** Convierte el texto en enlace navegable. */
  href?: string;
  /** Componente de enlace inyectado (p. ej. `next/link`); por defecto usa `<a>`. */
  LinkComponent?: React.ElementType;
  /** Texto mostrado cuando no hay contenido. */
  placeholder?: string;
  tooltipPlacement?: 'top' | 'top-start' | 'bottom-start';
  sx?: SxProps<Theme>;
};

/** Texto de una línea con puntos suspensivos y tooltip con el contenido completo al truncarse. */
function TruncatedText({
  text,
  maxChars = 74,
  variant = 'body2',
  fontWeight,
  color,
  href,
  LinkComponent,
  placeholder = '—',
  tooltipPlacement = 'top-start',
  sx,
}: TruncatedTextProps) {
  if (!text) {
    return (
      <Typography variant={variant} sx={{ color: 'text.secondary' }} noWrap>
        {placeholder}
      </Typography>
    );
  }

  const label = (
    <Typography
      variant={variant}
      noWrap
      sx={[
        { color: toSxColor(color) },
        { display: 'block', ...(fontWeight && { fontWeight }) },
        href ? { '&:hover': { color: 'primary.main' } } : {},
        ...(Array.isArray(sx) ? sx : [sx ?? {}]),
      ]}
    >
      {truncateString(text, maxChars)}
    </Typography>
  );

  return (
    <Tooltip title={text} placement={tooltipPlacement} whenTruncated={text.length <= maxChars}>
      {href ? (
        <MuiLink
          {...(LinkComponent ? { component: LinkComponent } : {})}
          href={href}
          underline="none"
          sx={{
            textDecoration: 'none',
            display: 'inline-block',
            maxWidth: '100%',
            verticalAlign: 'top',
          }}
        >
          {label}
        </MuiLink>
      ) : (
        <span style={{ display: 'inline-block', maxWidth: '100%', verticalAlign: 'top' }}>
          {label}
        </span>
      )}
    </Tooltip>
  );
}

export default TruncatedText;
