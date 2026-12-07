'use client';

import type { BoxProps } from '@mui/material/Box';
import Box from '@mui/material/Box';
import type { DialogProps } from '@mui/material/Dialog';
import Dialog from '@mui/material/Dialog';
import Fade from '@mui/material/Fade';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import DialogSkeleton from './DialogSkeleton';
import ModalDirtyContext, { useModalKey } from './ModalDirtyContext';
import { actionsModal, selectModalState } from './slice';

export type ModalTemplateProps = {
  id?: string;
  children: React.ReactNode;
  isLoading?: boolean;
  /**
   * Indica que el formulario interno tiene cambios sin guardar. Mientras sea `true`,
   * los clics fuera del diálogo o `Esc` no cierran el modal automáticamente.
   */
  isDirty?: boolean;
  dialogProps?: Omit<DialogProps, 'open'>;
  onClose?: () => void;
} & Omit<BoxProps, 'title'>;

export function ModalTemplate({
  id,
  onClose,
  children,
  dialogProps = {},
  isLoading = false,
  isDirty = false,
  ...props
}: ModalTemplateProps): React.ReactElement {
  const dispatch = useDispatch();
  const { components, orderComponents } = useSelector(selectModalState);
  const contextKey = useModalKey();

  const fallbackKey = React.useMemo(
    () => orderComponents[orderComponents.length - 1],
    // Se captura al montar el modal cuando no existe ModalKeyContext explícito.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const currentKey = contextKey ?? fallbackKey;
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'));
  const maxWidth = dialogProps.maxWidth || 'lg';
  const fullScreen = dialogProps.fullScreen ?? (isPhone && maxWidth !== 'xs');

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    dispatch(actionsModal.closeModal(currentKey));
  };

  return (
    <Box {...props}>
      <Dialog
        id={id}
        open={currentKey ? Boolean(components[currentKey]?.open) : false}
        fullWidth
        maxWidth={maxWidth}
        onClose={isDirty ? undefined : handleClose}
        {...dialogProps}
        fullScreen={fullScreen}
        disableEnforceFocus={dialogProps.disableEnforceFocus ?? true}
        slotProps={{
          ...dialogProps.slotProps,
          transition: {
            ...(typeof dialogProps.slotProps?.transition === 'object'
              ? dialogProps.slotProps.transition
              : {}),
            onExited: () => {
              dispatch(actionsModal.deleteModal(currentKey));
            },
          },
        }}
      >
        <ModalDirtyContext.Provider value={isDirty}>
          <Fade in key={isLoading ? 'skeleton' : 'loaded'} timeout={{ enter: 250, exit: 150 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                flex: '1 1 auto',
                minHeight: 0,
              }}
            >
              {isLoading ? (
                <DialogSkeleton
                  variant={maxWidth === 'xs' || maxWidth === 'sm' ? 'form' : 'detail'}
                />
              ) : (
                children
              )}
            </Box>
          </Fade>
        </ModalDirtyContext.Provider>
      </Dialog>
    </Box>
  );
}

export default ModalTemplate;
