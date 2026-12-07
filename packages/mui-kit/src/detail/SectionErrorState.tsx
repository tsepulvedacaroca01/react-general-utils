import RefreshIcon from '@mui/icons-material/Refresh';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import React from 'react';

export type SectionErrorStateLabels = {
  retry?: string;
  formatMessage?: (what: string) => string;
};

export type SectionErrorStateProps = {
  /** Qué no se pudo cargar, como frase nominal (p. ej. «los archivos de esta sección»). */
  what: string;
  /** Reintenta la consulta fallida (normalmente `refetch`). */
  onRetry: () => void;
  labels?: SectionErrorStateLabels;
};

const defaultFormatMessage = (what: string) =>
  `No se pudieron cargar ${what}. Revisa tu conexión e inténtalo de nuevo.`;

/** Estado de error compacto para una sección independiente dentro de una página de detalle. */
function SectionErrorState({ what, onRetry, labels }: SectionErrorStateProps) {
  const formatMessage = labels?.formatMessage ?? defaultFormatMessage;
  const retryLabel = labels?.retry ?? 'Reintentar';

  return (
    <Alert
      severity="error"
      variant="outlined"
      sx={{ my: 1.5, alignItems: 'center' }}
      action={
        <Button
          color="inherit"
          size="small"
          startIcon={<RefreshIcon />}
          onClick={onRetry}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {retryLabel}
        </Button>
      }
    >
      {formatMessage(what)}
    </Alert>
  );
}

export default SectionErrorState;
