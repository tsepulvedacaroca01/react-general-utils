'use client';

import type { Announcements, DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import Box from '@mui/material/Box';
import GlobalStyles from '@mui/material/GlobalStyles';
import Stack from '@mui/material/Stack';
import React from 'react';
import { createPortal } from 'react-dom';

import useHydrated from '../hooks/useHydrated';
import type { DroppableColumnLabels, KanbanColumn } from './DroppableColumn';
import DroppableColumn from './DroppableColumn';
import type { KanbanCardData } from './KanbanCard';
import KanbanCard from './KanbanCard';

export type { KanbanColumn };

function focusKanbanCard(cardId: string) {
  document.querySelector<HTMLElement>(`[data-kanban-card-id="${CSS.escape(cardId)}"]`)?.focus();
}

export type KanbanMoveEvent<T extends KanbanCardData = KanbanCardData> = {
  card: T;
  fromColumnId: string | null;
  fromColumnTitle: string | null;
  toColumnId: string;
  toColumnTitle: string;
};

export type KanbanBoardLabels = DroppableColumnLabels & {
  itemNoun?: string;
  screenReaderInstructions?: string;
};

export type KanbanBoardProps<T extends KanbanCardData = KanbanCardData> = {
  columns: KanbanColumn<T>[];
  /**
   * Se invoca al soltar una tarjeta en otra columna. Retornar `false` (o una promesa que resuelva `false`)
   * revierte el movimiento optimista de inmediato.
   */
  onCardMove?: (moveEvent: KanbanMoveEvent<T>) => void | Promise<boolean | void>;
  cardDensity?: 'standard' | 'dense';
  /** Renderizador opcional para personalizar la apariencia de cada tarjeta. */
  renderCard?: (
    card: T,
    options: { isDragging: boolean; index: number; density: 'standard' | 'dense' },
  ) => React.ReactNode;
  renderCardActions?: (card: T) => React.ReactNode;
  onCardClick?: (card: T) => void;
  labels?: KanbanBoardLabels;
};

function findColumnByCardId<T extends KanbanCardData>(
  cols: KanbanColumn<T>[],
  cardId: string,
): KanbanColumn<T> | undefined {
  return cols.find((col) => col.cards.some((c) => c.id === cardId));
}

function describeCard<T extends KanbanCardData>(
  cols: KanbanColumn<T>[],
  cardId: string,
  itemNoun: string,
): string {
  const card = findColumnByCardId(cols, cardId)?.cards.find((c) => c.id === cardId);

  return `«${card?.title || card?.code || itemNoun}»`;
}

function findColumnByOverId<T extends KanbanCardData>(
  cols: KanbanColumn<T>[],
  overId: string,
): KanbanColumn<T> | undefined {
  return cols.find((col) => col.id === overId) ?? findColumnByCardId(cols, overId);
}

function buildAnnouncements<T extends KanbanCardData>(
  cols: KanbanColumn<T>[],
  itemNoun: string,
): Announcements {
  return {
    onDragStart: ({ active }) => {
      const column = findColumnByCardId(cols, String(active.id));

      return `Tomaste ${describeCard(cols, String(active.id), itemNoun)}${column ? ` de la columna «${column.title}»` : ''}.`;
    },
    onDragOver: ({ active, over }) => {
      const column = over ? findColumnByOverId(cols, String(over.id)) : undefined;

      if (!column || column.id === findColumnByCardId(cols, String(active.id))?.id) return undefined;

      return `${describeCard(cols, String(active.id), itemNoun)} sobre la columna «${column.title}».`;
    },
    onDragEnd: ({ active }) => {
      const column = findColumnByCardId(cols, String(active.id));

      return `Soltaste ${describeCard(cols, String(active.id), itemNoun)}${column ? ` en la columna «${column.title}»` : ''}.`;
    },
    onDragCancel: ({ active }) =>
      `Cancelaste el movimiento de ${describeCard(cols, String(active.id), itemNoun)}.`,
  };
}

/**
 * Tablero Kanban genérico con arrastre por puntero y teclado accesible, actualizaciones
 * optimistas reversibles, confirmación asíncrona y portal de overlay.
 */
function KanbanBoard<T extends KanbanCardData = KanbanCardData>({
  columns: initialColumns,
  onCardMove,
  cardDensity = 'dense',
  renderCard,
  renderCardActions,
  onCardClick,
  labels,
}: KanbanBoardProps<T>) {
  const isHydrated = useHydrated();
  const [dragColumns, setDragColumns] = React.useState<KanbanColumn<T>[] | null>(null);
  const [activeCardId, setActiveCardId] = React.useState<string | null>(null);
  const [flashColumnId, setFlashColumnId] = React.useState<string | null>(null);

  const columns = dragColumns ?? initialColumns;
  const itemNoun = labels?.itemNoun ?? 'tarjeta';

  const dragColumnsRef = React.useRef<KanbanColumn<T>[] | null>(null);
  React.useLayoutEffect(() => {
    dragColumnsRef.current = dragColumns;
  });

  const dropPromiseRef = React.useRef<{ cardId: string; targetColId: string } | null>(null);
  const dropSafetyTimerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => {
    let id: ReturnType<typeof setTimeout> | undefined;
    if (flashColumnId) {
      id = setTimeout(() => setFlashColumnId(null), 900);
    }
    return () => clearTimeout(id);
  }, [flashColumnId]);

  React.useEffect(() => {
    if (!dropPromiseRef.current) return;
    const { cardId, targetColId } = dropPromiseRef.current;
    const col = findColumnByCardId(initialColumns, cardId);
    if (col?.id === targetColId) {
      clearTimeout(dropSafetyTimerRef.current);
      dropPromiseRef.current = null;
      setDragColumns(null);
    }
  }, [initialColumns]);

  const dragSourceRef = React.useRef<{
    card: T;
    columnId: string | null;
    columnTitle: string | null;
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  );

  const announcements = React.useMemo(
    () => buildAnnouncements(columns, itemNoun),
    [columns, itemNoun],
  );

  const screenReaderInstructions = React.useMemo(
    () => ({
      draggable:
        labels?.screenReaderInstructions ??
        `Para mover esta ${itemNoun} a otra columna, presiona Espacio. Muévela con las flechas, suéltala con Espacio o cancela con Escape.`,
    }),
    [labels?.screenReaderInstructions, itemNoun],
  );

  const activeCard = React.useMemo((): { card: T; column: KanbanColumn<T> } | null => {
    if (!activeCardId) return null;

    const col = findColumnByCardId(columns, activeCardId);
    const card = col?.cards.find((c) => c.id === activeCardId);

    return col && card ? { card, column: col } : null;
  }, [activeCardId, columns]);

  const handleDragStart = React.useCallback(
    ({ active }: DragStartEvent) => {
      const id = String(active.id);
      setActiveCardId(id);

      const startCols = dragColumnsRef.current ?? initialColumns;
      setDragColumns(startCols);

      const col = findColumnByCardId(startCols, id);
      const card = col?.cards.find((c) => c.id === id);

      if (card) {
        dragSourceRef.current = {
          card,
          columnId: col?.id ?? null,
          columnTitle: col?.title ?? null,
        };
      }
    },
    [initialColumns],
  );

  const handleDragOver = React.useCallback(({ active, over }: DragOverEvent) => {
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    if (activeId === overId) return;

    setDragColumns((prev) => {
      const prevCols = prev ?? [];
      const sourceCol = findColumnByCardId(prevCols, activeId);

      if (!sourceCol) return prev;

      const targetCol =
        prevCols.find((c) => c.id === overId) ?? findColumnByCardId(prevCols, overId);

      if (!targetCol || sourceCol.id === targetCol.id) return prev;

      const card = sourceCol.cards.find((c) => c.id === activeId);
      if (!card) return prev;

      const overCardIndex = targetCol.cards.findIndex((c) => c.id === overId);

      return prevCols.map((col) => {
        if (col.id === sourceCol.id) {
          return { ...col, cards: col.cards.filter((c) => c.id !== activeId) };
        }

        if (col.id === targetCol.id) {
          const newCards = [...col.cards];

          newCards.splice(overCardIndex >= 0 ? overCardIndex : newCards.length, 0, card);

          return { ...col, cards: newCards };
        }
        return col;
      });
    });
  }, []);

  const handleDragEnd = React.useCallback(
    ({ active, activatorEvent }: DragEndEvent) => {
      const activeId = String(active.id);
      setActiveCardId(null);

      if (activatorEvent instanceof KeyboardEvent) {
        requestAnimationFrame(() => requestAnimationFrame(() => focusKanbanCard(activeId)));
      }

      const src = dragSourceRef.current;
      dragSourceRef.current = null;

      const prevCols = dragColumnsRef.current ?? [];
      let crossColumnMove = false;

      if (onCardMove && src) {
        const toCol = findColumnByCardId(prevCols, activeId);

        if (toCol && toCol.id !== src.columnId) {
          crossColumnMove = true;
          const outcome = onCardMove({
            card: src.card,
            fromColumnId: src.columnId,
            fromColumnTitle: src.columnTitle,
            toColumnId: toCol.id,
            toColumnTitle: toCol.title,
          });

          void Promise.resolve(outcome).then((result) => {
            if (result !== false) return;

            clearTimeout(dropSafetyTimerRef.current);
            dropPromiseRef.current = null;
            setDragColumns(null);
          });

          setFlashColumnId(toCol.id);
          dropPromiseRef.current = { cardId: activeId, targetColId: toCol.id };

          clearTimeout(dropSafetyTimerRef.current);
          dropSafetyTimerRef.current = setTimeout(() => {
            dropPromiseRef.current = null;
            setDragColumns(null);
          }, 5000);
        }
      }

      if (!crossColumnMove) {
        setDragColumns(null);
      }
    },
    [onCardMove],
  );

  const handleDragCancel = React.useCallback(() => {
    setActiveCardId(null);
    dragSourceRef.current = null;
    clearTimeout(dropSafetyTimerRef.current);
    dropPromiseRef.current = null;
    setDragColumns(null);
  }, []);

  return (
    <DndContext
      sensors={sensors}
      accessibility={{ announcements, screenReaderInstructions }}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <Box
        sx={{
          overflowX: 'auto',
          pb: 1,
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'action.hover', borderRadius: 3 },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'action.disabledBackground', borderRadius: 3 },
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{ minWidth: columns.length * 260, alignItems: 'stretch', pb: 0.5 }}
        >
          {columns.map((col) => (
            <DroppableColumn
              key={col.id}
              col={col}
              activeCardId={activeCardId}
              cardDensity={cardDensity}
              renderCard={renderCard}
              renderCardActions={renderCardActions}
              onCardClick={onCardClick}
              isFlashing={flashColumnId === col.id}
              labels={labels}
            />
          ))}
        </Stack>
      </Box>

      {activeCardId && (
        <GlobalStyles styles={{ '.MuiTooltip-popper': { display: 'none !important' } }} />
      )}

      <GlobalStyles
        styles={(theme) => ({
          '[data-kanban-card-id]:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: 2,
            borderRadius: '8px',
          },
        })}
      />

      {isHydrated &&
        createPortal(
          <DragOverlay dropAnimation={{ duration: 180, easing: 'ease-out' }}>
            {activeCard ? (
              renderCard ? (
                renderCard(activeCard.card, { isDragging: true, index: 0, density: cardDensity })
              ) : (
                <KanbanCard card={activeCard.card} density={cardDensity} isDragging />
              )
            ) : null}
          </DragOverlay>,
          document.body,
        )}
    </DndContext>
  );
}

export default KanbanBoard;
