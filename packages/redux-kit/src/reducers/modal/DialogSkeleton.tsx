'use client';

import Box from '@mui/material/Box';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import React from 'react';

export type DialogSkeletonProps = {
  /**
   * `form` refleja un modal de creación/edición/confirmación; `detail` refleja un modal de resumen
   * con tarjetas de cifras y dos columnas, evitando saltos de altura al llegar los datos.
   */
  variant?: 'form' | 'detail';
};

function HeaderSkeleton(): React.ReactElement {
  return (
    <>
      <DialogTitle sx={{ pb: 1.5 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Skeleton
            variant="rounded"
            width={36}
            height={36}
            animation="wave"
            sx={{ borderRadius: 1.5, flexShrink: 0 }}
          />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width={180} height={26} animation="wave" />
            <Skeleton variant="text" width={110} height={16} animation="wave" />
          </Box>
          <Skeleton variant="circular" width={28} height={28} animation="wave" />
        </Stack>
      </DialogTitle>
      <Divider />
    </>
  );
}

function FooterSkeleton(): React.ReactElement {
  return (
    <DialogActions sx={{ p: 2.5, bgcolor: 'background.default', gap: 1 }}>
      <Skeleton variant="rounded" width={84} height={36} animation="wave" />
      <Skeleton variant="rounded" width={120} height={36} animation="wave" />
    </DialogActions>
  );
}

function FormBody(): React.ReactElement {
  return (
    <DialogContent sx={{ pt: 2.5, pb: 1.5 }}>
      <Stack spacing={3} sx={{ pt: 0.5 }}>
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} variant="rounded" height={56} animation="wave" />
        ))}
      </Stack>
    </DialogContent>
  );
}

function DetailBody(): React.ReactElement {
  return (
    <DialogContent sx={{ p: 3 }}>
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} variant="rounded" height={64} animation="wave" sx={{ flex: 1 }} />
        ))}
      </Stack>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
        {[0, 1].map((col) => (
          <Stack key={col} spacing={1.5} sx={{ flex: 1 }}>
            {[0, 1, 2, 3].map((row) => (
              <Box key={row}>
                <Skeleton variant="text" width="35%" height={16} animation="wave" />
                <Skeleton variant="text" width="70%" height={22} animation="wave" />
              </Box>
            ))}
          </Stack>
        ))}
      </Stack>
    </DialogContent>
  );
}

export function DialogSkeleton({ variant = 'detail' }: DialogSkeletonProps): React.ReactElement {
  return (
    <Box>
      <HeaderSkeleton />
      {variant === 'form' ? <FormBody /> : <DetailBody />}
      <FooterSkeleton />
    </Box>
  );
}

export default DialogSkeleton;
