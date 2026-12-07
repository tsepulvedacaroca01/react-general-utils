import Box from '@mui/material/Box';
import React from 'react';

import HelpHint from '../tooltips/HelpHint';

export type HeaderHelpProps = {
  title: string;
  /** Explicación de la columna mostrada en tooltip. */
  help: string;
  /** Si es `true`, el ícono «?» es enfocable con teclado y táctil (por defecto `false` en encabezados). */
  focusable?: boolean;
};

/** Título de columna seguido de un indicador de ayuda contextual «?». */
function HeaderHelp({ title, help, focusable = false }: HeaderHelpProps) {
  return (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
      {title}
      <HelpHint label={title} help={help} focusable={focusable} size={focusable ? 16 : 14} />
    </Box>
  );
}

export default HeaderHelp;
