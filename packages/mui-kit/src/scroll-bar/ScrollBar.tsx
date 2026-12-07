'use client';

import type { SxProps, Theme } from '@mui/material/styles';
import { styled } from '@mui/material/styles';
import React from 'react';
import type { Props } from 'simplebar-react';
import SimpleBarReact from 'simplebar-react';

const StyledSimpleBarReact = styled(SimpleBarReact)(() => ({
  height: '100%',
  width: '100%',
}));

export type ScrollBarProps = Props & {
  sx?: SxProps<Theme>;
};

/** Contenedor con scroll estilizado mediante `simplebar-react`. */
function ScrollBar({ children, ...others }: ScrollBarProps) {
  return <StyledSimpleBarReact {...others}>{children}</StyledSimpleBarReact>;
}

export default ScrollBar;
