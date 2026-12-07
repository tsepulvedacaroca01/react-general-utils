import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import React from 'react';
import type { IOptions } from 'sanitize-html';
import sanitizeHtml from 'sanitize-html';

export type SanitizeHTMLProps = {
  html: string;
  options?: IOptions;
  sx?: SxProps<Theme>;
};

export const DEFAULT_SANITIZE_OPTIONS: IOptions = {
  ...sanitizeHtml.defaults,
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    'img',
    'iframe',
    'table',
    'td',
    'th',
    'tbody',
    'tr',
    'thead',
    'code',
    'pre',
  ],
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    iframe: ['loading', 'title', 'src', 'width', 'height'],
  },
};

/** Renderiza HTML sanitizado de forma segura dentro de un `Box` de Material UI. */
function SanitizeHTML({ html, options = DEFAULT_SANITIZE_OPTIONS, sx }: SanitizeHTMLProps) {
  return <Box sx={sx} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html, options) }} />;
}

export default SanitizeHTML;
