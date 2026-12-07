import type { ButtonProps } from '@mui/material/Button';
import type { IconButtonProps } from '@mui/material/IconButton';
import IconButton from '@mui/material/IconButton';
import type { CSSObject } from '@mui/material/styles';
import { alpha, styled } from '@mui/material/styles';
import type React from 'react';

export type StyledIconButtonExtraProps = {
  variant?: Exclude<ButtonProps['variant'], 'text'>;
  circle?: boolean;
};

export type StyledIconButtonProps = IconButtonProps & StyledIconButtonExtraProps;

/** `IconButton` con variantes `contained` (fondo teñido) y `outlined`, adaptable a modo oscuro. */
const StyledIconButton: React.ComponentType<StyledIconButtonProps> = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'circle' && prop !== 'variant',
})<StyledIconButtonExtraProps>(({ theme, color, circle = false, variant = 'contained' }) => {
  const overrides: CSSObject = {};

  const colorAsVariant = color === 'inherit' || color === 'default' ? 'primary' : color;

  if (variant === 'contained' && colorAsVariant) {
    overrides.backgroundColor = alpha(theme.palette[colorAsVariant].main, 0.15);
    overrides.color = theme.palette[colorAsVariant].main;
    overrides[':hover'] = {
      backgroundColor: alpha(theme.palette[colorAsVariant].main, 0.25),
    };
  }

  if (variant === 'outlined' && colorAsVariant) {
    overrides.border = `1px solid ${theme.palette[colorAsVariant].main}`;
    overrides.color = theme.palette[colorAsVariant].main;
  }

  if (!circle) {
    overrides.borderRadius = '4px';
  }

  return {
    ...overrides,
    '&.Mui-disabled': {
      background: theme.palette.action.disabledBackground,
      color: theme.palette.text.disabled,
    },
  };
});

export default StyledIconButton;
