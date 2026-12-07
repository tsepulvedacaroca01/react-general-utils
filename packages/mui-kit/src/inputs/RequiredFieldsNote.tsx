import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import React from 'react';

export type RequiredFieldsNoteProps = {
  /** Texto aclaratorio (por defecto `'Los campos marcados con * son obligatorios.'`). */
  text?: string;
  sx?: SxProps<Theme>;
};

/** Leyenda estándar al inicio de formularios con campos obligatorios marcados con `*`. */
function RequiredFieldsNote({
  text = 'Los campos marcados con * son obligatorios.',
  sx,
}: RequiredFieldsNoteProps) {
  return (
    <Typography
      variant="caption"
      component="p"
      sx={[{ color: 'text.secondary' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {text}
    </Typography>
  );
}

export default RequiredFieldsNote;
