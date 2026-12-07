'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { m, useAnimation } from 'framer-motion';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';
import type { KanbanCardData } from './KanbanCard';
import SortableCardItem from './SortableCardItem';

export type KanbanColumn<T extends KanbanCardData = KanbanCardData> = {
  id: string;
  title: string;
  color: string;
  bgColor: string;
  cards: T[];
  /** Total reportado por servidor (sobreescribe `cards.length` en el contador). */
  totalCount?: number;
  /** Línea secundaria bajo el título (p. ej. suma o resumen de la columna). */
  summary?: { label: string; tooltip?: string };
  isLoading?: boolean;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onLoadMore?: () => void;
};

export type DroppableColumnLabels = {
  empty?: string;
  dropHere?: string;
  roleDescription?: string;
};

export type DroppableColumnProps<T extends KanbanCardData = KanbanCardData> = {
  col: KanbanColumn<T>;
  activeCardId: string | null;
  cardDensity: 'standard' | 'dense';
  renderCard?: (
    card: T,
    options: { isDragging: boolean; index: number; density: 'standard' | 'dense' },
  ) => React.ReactNode;
  renderCardActions?: (card: T) => React.ReactNode;
  onCardClick?: (card: T) => void;
  /** Activa un destello concéntrico cuando una tarjeta aterriza en esta columna. */
  isFlashing?: boolean;
  labels?: DroppableColumnLabels;
};

/** Columna Kanban con zona droppable, scroll infinito y tarjetas ordenables. */
function DroppableColumn<T extends KanbanCardData = KanbanCardData>({
  col,
  activeCardId,
  cardDensity,
  renderCard,
  renderCardActions,
  onCardClick,
  isFlashing = false,
  labels,
}: DroppableColumnProps<T>) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id });
  const cardIds = col.cards.map((c) => c.id);
  const controls = useAnimation();

  React.useEffect(() => {
    if (!isFlashing) return;
    void controls.start({
      boxShadow: [
        `0 0 0 0px ${col.color}00`,
        `0 0 0 4px ${col.color}90`,
        `0 0 0 6px ${col.color}50`,
        `0 0 0 3px ${col.color}28`,
        `0 0 0 0px ${col.color}00`,
      ],
      transition: { duration: 0.75, ease: 'easeOut' },
    });
  }, [isFlashing, col.color, controls]);

  const emptyLabel = labels?.empty ?? 'Sin elementos';
  const dropHereLabel = labels?.dropHere ?? 'Soltar aquí';

  return (
    <m.div
      animate={controls}
      style={{ flex: 1, minWidth: 240, borderRadius: 12, display: 'flex', flexDirection: 'column' }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          border: '1px solid',
          borderColor: isOver ? col.color : 'divider',
          overflow: 'hidden',
          bgcolor: 'background.default',
          transition: 'border-color 0.15s ease',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: 'calc(100dvh - 140px)',
        }}
      >
        <Box
          sx={{
            px: 1.75,
            py: 1.25,
            bgcolor: isOver ? `${col.color}1a` : col.bgColor,
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            transition: 'background-color 0.15s ease',
            gap: 1,
          }}
        >
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: col.color, flexShrink: 0 }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              noWrap
              sx={{ color: col.color, fontSize: '0.8rem', letterSpacing: 0.3, fontWeight: 700 }}
            >
              {col.title}
            </Typography>
            {col.summary && (
              <Tooltip title={col.summary.tooltip ?? ''} arrow placement="top">
                <Typography
                  variant="caption"
                  noWrap
                  sx={{
                    color: 'text.secondary',
                    display: 'block',
                    fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.3,
                  }}
                >
                  {col.summary.label}
                </Typography>
              </Tooltip>
            )}
          </Box>
          <Box
            sx={{
              bgcolor: col.color,
              color: '#fff',
              borderRadius: 10,
              px: 0.75,
              py: 0.1,
              fontSize: '0.65rem',
              fontWeight: 700,
              lineHeight: 1.6,
              minWidth: 18,
              textAlign: 'center',
            }}
          >
            {col.totalCount ?? col.cards.length}
          </Box>
        </Box>

        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          <Stack
            ref={setNodeRef}
            spacing={1.25}
            onScroll={(e: React.UIEvent<HTMLDivElement>) => {
              if (!col.onLoadMore || !col.hasNextPage || col.isFetchingNextPage) return;
              const el = e.currentTarget;
              if (el.scrollHeight - el.scrollTop - el.clientHeight < 80) {
                col.onLoadMore();
              }
            }}
            sx={{
              p: 1.25,
              minHeight: 80,
              flex: 1,
              overflowY: 'auto',
              bgcolor: isOver ? `${col.color}08` : 'transparent',
              transition: 'background-color 0.15s ease',
              '&::-webkit-scrollbar': { width: 4 },
              '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
              '&::-webkit-scrollbar-thumb': {
                bgcolor: 'action.disabledBackground',
                borderRadius: 2,
                '&:hover': { bgcolor: 'action.disabled' },
              },
            }}
          >
            {col.isLoading ? (
              <>
                <Skeleton variant="rounded" height={130} sx={{ borderRadius: 1.5 }} />
                <Skeleton variant="rounded" height={130} sx={{ borderRadius: 1.5, opacity: 0.65 }} />
                <Skeleton variant="rounded" height={130} sx={{ borderRadius: 1.5, opacity: 0.35 }} />
              </>
            ) : col.cards.length === 0 ? (
              <Box
                sx={{
                  py: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1.5px dashed',
                  borderColor: isOver ? col.color : 'divider',
                  borderRadius: 2,
                  transition: 'border-color 0.15s ease',
                }}
              >
                <Typography variant="caption" sx={{ color: isOver ? col.color : 'text.secondary' }}>
                  {isOver ? dropHereLabel : emptyLabel}
                </Typography>
              </Box>
            ) : (
              col.cards.map((card, index) => (
                <SortableCardItem
                  key={card.id}
                  card={card}
                  index={index}
                  isActiveCard={activeCardId === card.id}
                  density={cardDensity}
                  renderCard={renderCard}
                  renderCardActions={renderCardActions}
                  onCardClick={onCardClick}
                  roleDescription={labels?.roleDescription}
                />
              ))
            )}

            {col.isFetchingNextPage && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 1.5 }}>
                <CircularProgress size={18} sx={{ color: col.color }} />
              </Box>
            )}
          </Stack>
        </SortableContext>
      </Paper>
    </m.div>
  );
}

export default DroppableColumn;
