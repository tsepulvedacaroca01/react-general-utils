'use client';

import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import Link from '@mui/material/Link';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import React from 'react';

import type { GuardedCloseLabels } from './useGuardedClose';
import useGuardedClose from './useGuardedClose';

function isModifierClick(event: React.MouseEvent): boolean {
  return event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
}

export type ModalFooterProps = {
  /** Callback de cierre del modal. */
  onClose: () => void;
  /** Etiqueta del botón de cierre/cancelación (por defecto `'Cerrar'` o `'Cancelar'`). */
  closeLabel?: string;
  /** Resumen breve mostrado a la izquierda de los botones. */
  summary?: React.ReactNode;
  /** Acción primaria ejecutada al hacer clic (si no se usa `submitsForm` ni `submitHref`). */
  onSubmit?: () => void;
  /** Convierte el botón primario en `type="submit"` para formularios envueltos en `<ModalForm>`. */
  submitsForm?: boolean;
  /** Convierte el botón primario en enlace hacia esta ruta y cierra el modal al navegar. */
  submitHref?: string;
  /** Componente de enlace personalizado (p. ej. `next/link`). Por defecto usa `'a'`. */
  LinkComponent?: React.ElementType;
  /** Contenido del botón primario. */
  submitLabel?: React.ReactNode;
  /** Ícono inicial del botón primario. */
  submitIcon?: React.ReactNode;
  /** Color MUI del botón primario (por defecto `'primary'`). */
  submitColor?: 'primary' | 'error' | 'warning' | 'success' | 'info' | 'inherit';
  /** Estado de envío en curso: muestra spinner y deshabilita cancelar. */
  isSubmitting?: boolean;
  /** Deshabilita el botón primario independientemente de `isSubmitting`. */
  submitDisabled?: boolean;
  /** Tooltip contextual sobre el botón primario (útil cuando está deshabilitado). */
  submitTooltip?: string;
  /** Textos personalizables del popover de descarte cuando el formulario está modificado. */
  guardedCloseLabels?: GuardedCloseLabels;
};

export function ModalFooter({
  onClose,
  closeLabel,
  summary,
  onSubmit,
  submitsForm,
  submitHref,
  LinkComponent = 'a',
  submitLabel,
  submitIcon,
  submitColor = 'primary',
  isSubmitting,
  submitDisabled,
  submitTooltip,
  guardedCloseLabels,
}: ModalFooterProps): React.ReactElement {
  const close = useGuardedClose(onClose, guardedCloseLabels);

  const summaryNode =
    summary != null ? (
      <Typography
        variant="body2"
        component="div"
        sx={{ color: 'text.secondary', mr: 'auto', minWidth: 0 }}
      >
        {summary}
      </Typography>
    ) : null;

  if (onSubmit == null && submitHref == null && !submitsForm) {
    return (
      <DialogActions sx={{ p: 2.5, gap: 1, flexWrap: 'wrap', bgcolor: 'background.default' }}>
        {summaryNode}
        <Button
          variant="outlined"
          color="inherit"
          onClick={onClose}
          sx={{ color: 'text.primary', borderColor: 'divider' }}
        >
          {closeLabel ?? 'Cerrar'}
        </Button>
      </DialogActions>
    );
  }

  const submitButton = (
    <Button
      variant="contained"
      color={submitColor}
      loading={isSubmitting}
      disabled={submitDisabled}
      type={submitsForm ? 'submit' : 'button'}
      onClick={submitsForm ? undefined : onSubmit}
      startIcon={submitIcon}
    >
      {submitLabel}
    </Button>
  );

  return (
    <DialogActions sx={{ p: 2.5, gap: 1, flexWrap: 'wrap', bgcolor: 'background.default' }}>
      {summaryNode}
      <Button
        variant="text"
        color="inherit"
        onClick={close.onClick}
        disabled={isSubmitting}
        sx={{ color: 'text.secondary' }}
      >
        {closeLabel ?? 'Cancelar'}
      </Button>
      {close.popover}
      <Tooltip title={submitTooltip ?? ''} arrow>
        <span>
          {submitHref != null ? (
            <Link
              component={LinkComponent}
              href={submitHref}
              onClick={(event: React.MouseEvent) => {
                if (!isModifierClick(event)) onClose();
              }}
              sx={{ textDecoration: 'none' }}
            >
              {submitButton}
            </Link>
          ) : (
            submitButton
          )}
        </span>
      </Tooltip>
    </DialogActions>
  );
}

export default ModalFooter;
