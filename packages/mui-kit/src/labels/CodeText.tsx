import Typography from '@mui/material/Typography';
import React from 'react';

export type CodeTextProps = {
  /** Código o identificador legible de un registro (p. ej. `REG-0012`). */
  code: string;
};

/** Muestra un código identificador en negrita limpia sin caja de color ni borde. */
function CodeText({ code }: CodeTextProps) {
  return (
    <Typography variant="body2" noWrap sx={{ fontWeight: 700, letterSpacing: 0.25 }}>
      {code}
    </Typography>
  );
}

export default CodeText;
