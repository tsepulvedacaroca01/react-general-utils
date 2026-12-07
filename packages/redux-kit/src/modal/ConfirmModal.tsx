'use client';

import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import HelpOutlinedIcon from '@mui/icons-material/HelpOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Alert from '@mui/material/Alert';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import React from 'react';

import ModalTemplate from '../reducers/modal/ModalTemplate';
import { useModalActions } from '../reducers/modal/slice';
import ModalFooter from './ModalFooter';
import type { ModalTone } from './ModalHeader';
import ModalHeader from './ModalHeader';

/** Resultado esperado de `onConfirm`: `void` o `{}` cierra el modal; `{ error }` lo mantiene abierto mostrando el mensaje. */
export type ConfirmResult = void | { error?: string };

export type ConfirmModalOptions = {
  /** Nivel de severidad visual del mosaico de ícono y botón de confirmación. */
  tone?: ModalTone;
  /** Reemplaza el ícono asociado al tono. */
  icon?: React.ReactNode;
  /** Título breve de la acción a confirmar. */
  title: string;
  /** Descripción de consecuencias (aceptar nodos React escapados, nunca HTML crudo). */
  description: React.ReactNode;
  /** Verbo explícito del botón de confirmación. */
  confirmLabel: string;
  cancelLabel?: string;
  /** Acción ejecutada al confirmar; mientras está pendiente bloquea el cierre del diálogo. */
  onConfirm: () => Promise<ConfirmResult> | ConfirmResult;
  /** Texto exacto que debe escribir la persona usuaria para habilitar la confirmación en acciones destructivas. */
  typeToConfirm?: string;
  /** Mensaje de error genérico cuando `onConfirm` lanza una excepción no controlada. */
  genericErrorMessage?: string;
};

const TONE_ICON = {
  neutral: <HelpOutlinedIcon fontSize="small" />,
  danger: <DeleteOutlinedIcon fontSize="small" />,
  warning: <WarningAmberIcon fontSize="small" />,
  success: <CheckCircleOutlinedIcon fontSize="small" />,
} as const satisfies Record<ModalTone, React.ReactNode>;

const TONE_BUTTON_COLOR = {
  neutral: 'primary',
  danger: 'error',
  warning: 'warning',
  success: 'success',
} as const satisfies Record<ModalTone, 'primary' | 'error' | 'warning' | 'success'>;

const DEFAULT_GENERIC_ERROR =
  'No se pudo completar la acción. Inténtalo de nuevo; si sigue fallando, avisa a soporte.';

export function ConfirmModal({
  tone = 'neutral',
  icon,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  typeToConfirm,
  genericErrorMessage = DEFAULT_GENERIC_ERROR,
}: ConfirmModalOptions): React.ReactElement {
  const { closeModal } = useModalActions();
  const [isPending, setIsPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [typed, setTyped] = React.useState('');

  const typedMatches = typeToConfirm == null || typed.trim() === typeToConfirm;

  const handleConfirm = () => {
    setIsPending(true);
    setError(null);
    Promise.resolve()
      .then(onConfirm)
      .then((result) => {
        if (result != null && result.error != null) {
          setError(result.error);
          setIsPending(false);
          return;
        }
        closeModal();
      })
      .catch(() => {
        setError(genericErrorMessage);
        setIsPending(false);
      });
  };

  const handleClose = () => {
    if (!isPending) closeModal();
  };

  return (
    <ModalTemplate
      dialogProps={{
        maxWidth: 'xs',
        fullWidth: true,
        onClose: isPending ? undefined : () => closeModal(),
      }}
    >
      <ModalHeader
        icon={icon ?? TONE_ICON[tone]}
        tone={tone}
        title={title}
        onClose={handleClose}
      />
      <DialogContent sx={{ pt: 2.5, pb: 1.5 }}>
        <Stack spacing={2}>
          <Typography variant="body2" component="div" sx={{ color: 'text.primary', lineHeight: 1.6 }}>
            {description}
          </Typography>
          {typeToConfirm != null && (
            <TextField
              size="small"
              fullWidth
              autoFocus
              value={typed}
              disabled={isPending}
              onChange={(event) => setTyped(event.target.value)}
              label={`Escribe «${typeToConfirm}» para confirmar`}
            />
          )}
          {error != null && (
            <Alert severity="error" variant="outlined">
              {error}
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <ModalFooter
        onClose={handleClose}
        closeLabel={cancelLabel ?? 'Cancelar'}
        onSubmit={handleConfirm}
        submitLabel={confirmLabel}
        submitColor={TONE_BUTTON_COLOR[tone]}
        isSubmitting={isPending}
        submitDisabled={!typedMatches}
        submitTooltip={
          !typedMatches ? `Escribe «${typeToConfirm}» tal cual para habilitar la acción.` : undefined
        }
      />
    </ModalTemplate>
  );
}

export default ConfirmModal;
