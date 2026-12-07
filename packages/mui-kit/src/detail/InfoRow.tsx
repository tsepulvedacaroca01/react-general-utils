import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React from 'react';

export type InfoRowProps = {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
};

/** Fila clave-valor con ícono alineado al inicio para tarjetas y vistas de detalle. */
function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1.25 }}>
      <Box
        sx={{
          mt: 0.25,
          color: 'primary.main',
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, display: 'block' }}>
          {label}
        </Typography>
        <Box sx={{ mt: 0.25 }}>{value}</Box>
      </Box>
    </Box>
  );
}

export default InfoRow;
