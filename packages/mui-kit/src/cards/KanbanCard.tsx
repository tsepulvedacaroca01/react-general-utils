'use client';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { m } from 'framer-motion';
import isEqual from 'lodash/isEqual.js';
import React from 'react';

import { MOTION_DURATION_BASE, MOTION_EASE } from '../animation/motionTokens';
import useReducedMotionSafe from '../animation/useReducedMotionSafe';
import { readableColor } from '../theme/readableColor';

/** Estructura genérica de datos de una tarjeta dentro de `KanbanBoard`. */
export type KanbanCardData = {
  id: string;
  code?: string;
  title?: string;
  subtitle?: string;
  accentColor?: string;
  badge?: React.ReactNode;
  meta?: React.ReactNode;
  footer?: React.ReactNode;
  /** Carga arbitraria que el consumidor puede adjuntar a la tarjeta. */
  payload?: unknown;
};

export type KanbanCardProps<T extends KanbanCardData = KanbanCardData> = {
  card: T;
  isDragging?: boolean;
  density?: 'standard' | 'dense';
  /** Posición en la columna para entrada escalonada. */
  index?: number;
  animateEntrance?: boolean;
  renderCardActions?: (card: T) => React.ReactNode;
  onCardClick?: (card: T) => void;
};

/** Tarjeta genérica memoizada para tableros Kanban con densidad configurable y soporte de arrastre. */
function KanbanCardInner<T extends KanbanCardData = KanbanCardData>({
  card,
  isDragging = false,
  density = 'dense',
  index = 0,
  animateEntrance = true,
  renderCardActions,
  onCardClick,
}: KanbanCardProps<T>) {
  const reduceMotion = useReducedMotionSafe();
  const isDense = density === 'dense';
  const shouldAnimate = animateEntrance && !isDragging && !reduceMotion;

  return (
    <m.div
      initial={shouldAnimate ? { opacity: 0, y: 6 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION_DURATION_BASE, delay: Math.min(index * 0.03, 0.2), ease: MOTION_EASE }}
    >
      <Paper
        elevation={isDragging ? 6 : 0}
        onClick={onCardClick ? () => onCardClick(card) : undefined}
        sx={(theme) => ({
          p: isDense ? 1.5 : 2,
          borderRadius: 2,
          border: '1px solid',
          borderColor: isDragging ? 'primary.main' : 'divider',
          borderLeft: card.accentColor
            ? `3px solid ${readableColor(theme, card.accentColor)}`
            : undefined,
          bgcolor: 'background.paper',
          cursor: onCardClick ? 'pointer' : 'grab',
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
          '&:hover': onCardClick
            ? { borderColor: 'primary.main', boxShadow: 1 }
            : undefined,
        })}
      >
        <Stack spacing={isDense ? 0.75 : 1}>
          {(card.code || card.badge || renderCardActions) && (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0 }}>
                {card.code && (
                  <Typography
                    variant="caption"
                    noWrap
                    sx={{ fontWeight: 700, color: 'text.secondary', letterSpacing: 0.25 }}
                  >
                    {card.code}
                  </Typography>
                )}
                {card.badge}
              </Stack>
              {renderCardActions && !isDragging && (
                <Box
                  onClick={(event) => event.stopPropagation()}
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}
                >
                  {renderCardActions(card)}
                </Box>
              )}
            </Stack>
          )}

          {card.title && (
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: 'text.primary',
                display: '-webkit-box',
                WebkitLineClamp: isDense ? 2 : 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {card.title}
            </Typography>
          )}

          {!isDense && card.subtitle && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {card.subtitle}
            </Typography>
          )}

          {card.meta && <Box>{card.meta}</Box>}
          {card.footer && (
            <Box sx={{ pt: 0.5, borderTop: '1px solid', borderColor: 'divider' }}>{card.footer}</Box>
          )}
        </Stack>
      </Paper>
    </m.div>
  );
}

function areKanbanCardPropsEqual<T extends KanbanCardData>(
  prev: KanbanCardProps<T>,
  next: KanbanCardProps<T>,
): boolean {
  return (
    prev.isDragging === next.isDragging &&
    prev.density === next.density &&
    prev.animateEntrance === next.animateEntrance &&
    prev.renderCardActions === next.renderCardActions &&
    prev.onCardClick === next.onCardClick &&
    (prev.card === next.card || isEqual(prev.card, next.card))
  );
}

const KanbanCard = React.memo(KanbanCardInner, areKanbanCardPropsEqual) as typeof KanbanCardInner;

export default KanbanCard;
