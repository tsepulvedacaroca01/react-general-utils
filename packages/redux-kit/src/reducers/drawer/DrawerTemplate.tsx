'use client';

import type { BoxProps } from '@mui/material/Box';
import Box from '@mui/material/Box';
import type { DrawerProps } from '@mui/material/Drawer';
import Drawer from '@mui/material/Drawer';
import Fade from '@mui/material/Fade';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { actionsDrawer, selectDrawerState } from './slice';

export const DrawerKeyContext = React.createContext<string | undefined>(undefined);

function DrawerSkeleton(): React.ReactElement {
  return (
    <Box sx={{ p: 2.5 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 3 }}>
        <Skeleton
          variant="rounded"
          width={36}
          height={36}
          sx={{ borderRadius: 2.5 }}
          animation="wave"
        />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="60%" height={24} animation="wave" />
          <Skeleton variant="text" width="40%" height={18} animation="wave" />
        </Box>
      </Stack>
      <Stack spacing={1.5}>
        {[0, 1, 2, 3].map((index) => (
          <Skeleton
            key={index}
            variant="rounded"
            height={56}
            sx={{ borderRadius: 2 }}
            animation="wave"
          />
        ))}
      </Stack>
    </Box>
  );
}

export type DrawerTemplateProps = {
  id?: string;
  children: React.ReactNode;
  isLoading?: boolean;
  drawerProps?: Omit<DrawerProps, 'open' | 'anchor'>;
  onClose?: () => void;
} & Omit<BoxProps, 'title'>;

export function DrawerTemplate({
  id,
  onClose,
  children,
  drawerProps = {},
  isLoading = false,
  ...props
}: DrawerTemplateProps): React.ReactElement {
  const dispatch = useDispatch();
  const { components, orderComponents } = useSelector(selectDrawerState);
  const contextKey = React.useContext(DrawerKeyContext);

  const fallbackKey = React.useMemo(
    () => orderComponents[orderComponents.length - 1],
    // Se captura al montar el drawer cuando no existe DrawerKeyContext explícito.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const currentKey = contextKey ?? fallbackKey;
  const entry = currentKey ? components[currentKey] : undefined;
  const side = entry?.side ?? 'right';

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    dispatch(actionsDrawer.closeDrawer(currentKey));
  };

  return (
    <Box {...props}>
      <Drawer
        id={id}
        anchor={side}
        open={Boolean(entry?.open)}
        onClose={handleClose}
        {...drawerProps}
        sx={[
          {
            zIndex: (theme) => theme.zIndex.drawer + 20,
          },
          ...(Array.isArray(drawerProps.sx)
            ? drawerProps.sx
            : drawerProps.sx
              ? [drawerProps.sx]
              : []),
        ]}
        slotProps={{
          ...drawerProps.slotProps,
          paper: {
            elevation: 8,
            sx: {
              width: side === 'left' || side === 'right' ? { xs: '100vw', sm: 400, md: 480 } : '100%',
              maxWidth: '100vw',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRight: side === 'left' ? '1px solid' : 'none',
              borderLeft: side === 'right' ? '1px solid' : 'none',
              borderColor: 'divider',
              backgroundColor: 'background.default',
            },
            ...(typeof drawerProps.slotProps?.paper === 'object'
              ? drawerProps.slotProps.paper
              : {}),
          },
          transition: {
            ...(typeof drawerProps.slotProps?.transition === 'object'
              ? drawerProps.slotProps.transition
              : {}),
            onExited: () => {
              dispatch(actionsDrawer.deleteDrawer(currentKey));
            },
          },
        }}
      >
        <Fade in key={isLoading ? 'skeleton' : 'loaded'} timeout={{ enter: 250, exit: 150 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {isLoading ? <DrawerSkeleton /> : children}
          </Box>
        </Fade>
      </Drawer>
    </Box>
  );
}

export default DrawerTemplate;
