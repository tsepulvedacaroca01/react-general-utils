'use client';

import PercentIcon from '@mui/icons-material/Percent';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import MuiLink from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import { m } from 'framer-motion';
import React from 'react';

import useReducedMotionSafe from '../animation/useReducedMotionSafe';
import { pastelBackground, readableColor } from '../theme/readableColor';
import Tooltip from '../tooltips/Tooltip';

export type MetricSize = 'default' | 'compact' | 'dense';

export type MetricProps = {
  label: string;
  count: number | null;
  countDisplay?: string;
  subLabel?: string;
  total?: number;
  icon: React.ReactNode;
  color: string;
  bgColor?: string;
  isLoading?: boolean;
  /** Densidad visual de la tarjeta (por defecto `'default'`). */
  size?: MetricSize;
  /** Convierte toda la tarjeta en enlace navegable. */
  href?: string;
  /** Componente de enlace inyectado (p. ej. `next/link`). */
  LinkComponent?: React.ElementType;
  /** Explicación en tooltip. */
  tooltip?: string;
  /** Texto junto al porcentaje sobre el total (por defecto `'del total'`). */
  totalLabel?: string;
};

const sizeTokens: Record<
  MetricSize,
  {
    contentSx: Record<string, unknown>;
    actionsSx: Record<string, unknown>;
    labelFontSize: string;
    countVariant: 'h4' | 'h5' | 'h6';
    subLabelFontSize: string;
    iconBox: number;
    iconBorderRadius: number;
    percentIconSize: number;
    percentFontSize: string;
  }
> = {
  default: {
    contentSx: {},
    actionsSx: { mb: 1, pt: 0 },
    labelFontSize: '0.8rem',
    countVariant: 'h4',
    subLabelFontSize: '0.72rem',
    iconBox: 32,
    iconBorderRadius: 2,
    percentIconSize: 16,
    percentFontSize: '0.75rem',
  },
  compact: {
    contentSx: { p: '12px !important', pb: '8px !important' },
    actionsSx: { mb: 0.5, pt: 0, px: 1.5 },
    labelFontSize: '0.74rem',
    countVariant: 'h5',
    subLabelFontSize: '0.68rem',
    iconBox: 28,
    iconBorderRadius: 1.5,
    percentIconSize: 14,
    percentFontSize: '0.7rem',
  },
  dense: {
    contentSx: { p: '10px !important', pb: '6px !important' },
    actionsSx: { mb: 0.25, pt: 0, px: 1.25 },
    labelFontSize: '0.68rem',
    countVariant: 'h6',
    subLabelFontSize: '0.64rem',
    iconBox: 24,
    iconBorderRadius: 1,
    percentIconSize: 12,
    percentFontSize: '0.65rem',
  },
};

/** Tarjeta de métrica KPI con ícono acentuado, porcentaje opcional y soporte de enlace/skeleton. */
function Metric({
  label,
  count,
  countDisplay,
  subLabel,
  total = 0,
  icon,
  color,
  bgColor = '#ffffff',
  isLoading = false,
  size = 'default',
  href,
  LinkComponent,
  tooltip,
  totalLabel = 'del total',
}: MetricProps) {
  const reduceMotion = useReducedMotionSafe();
  const tokens = sizeTokens[size];
  const percentage = count != null && total > 0 ? Math.round((count / total) * 100) : 0;
  const renderedCount = countDisplay ?? (count == null ? '—' : formatNumber(count));

  const card = (
    <m.div
      style={{ height: '100%' }}
      initial={reduceMotion ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.25, delay: 0.1 }}
    >
      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          height: '100%',
          ...(href && {
            transition: 'border-color 0.15s, box-shadow 0.15s',
            '&:hover': { borderColor: (t) => readableColor(t, color), boxShadow: 1 },
          }),
        }}
      >
        <CardContent sx={tokens.contentSx}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Box>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 500,
                  mb: 0.5,
                  fontSize: tokens.labelFontSize,
                }}
              >
                {isLoading ? <Skeleton width={80} /> : label}
              </Typography>
              <Typography
                variant={tokens.countVariant}
                sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.2 }}
              >
                {isLoading ? <Skeleton width={60} /> : renderedCount}
              </Typography>
              {!isLoading && subLabel ? (
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    color: 'text.secondary',
                    mt: 0.5,
                    fontSize: tokens.subLabelFontSize,
                  }}
                >
                  {subLabel}
                </Typography>
              ) : null}
            </Box>
            <Box
              sx={{
                width: tokens.iconBox,
                height: tokens.iconBox,
                borderRadius: tokens.iconBorderRadius,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: (t) =>
                  isLoading ? t.palette.action.hover : pastelBackground(t, bgColor, color),
                color: (t) => readableColor(t, color),
                flexShrink: 0,
              }}
            >
              {isLoading ? (
                <Skeleton variant="rounded" width={tokens.iconBox} height={tokens.iconBox} />
              ) : (
                icon
              )}
            </Box>
          </Box>
        </CardContent>
        {(total > 0 || isLoading) && (
          <CardActions sx={tokens.actionsSx}>
            <Grid container sx={{ width: '100%' }}>
              <Grid
                size={{ xs: 12 }}
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                {isLoading ? (
                  <Skeleton width={80} height={20} />
                ) : (
                  <>
                    <PercentIcon
                      sx={{ fontSize: tokens.percentIconSize, color: (t) => readableColor(t, color) }}
                    />
                    <Typography
                      variant="caption"
                      sx={{
                        color: (t) => readableColor(t, color),
                        fontWeight: 600,
                        fontSize: tokens.percentFontSize,
                      }}
                    >
                      {percentage}%
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        ml: 0.5,
                        fontSize: tokens.percentFontSize,
                      }}
                    >
                      {totalLabel}
                    </Typography>
                  </>
                )}
              </Grid>
            </Grid>
          </CardActions>
        )}
      </Card>
    </m.div>
  );

  const linked = href ? (
    <MuiLink
      {...(LinkComponent ? { component: LinkComponent } : {})}
      href={href}
      underline="none"
      sx={{ textDecoration: 'none', color: 'inherit', display: 'block', height: '100%' }}
    >
      {card}
    </MuiLink>
  ) : (
    card
  );

  return tooltip ? (
    <Tooltip title={tooltip} arrow placement="top">
      {linked}
    </Tooltip>
  ) : (
    linked
  );
}

export default Metric;
