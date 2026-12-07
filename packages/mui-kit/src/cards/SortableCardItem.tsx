'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import React from 'react';

import type { KanbanCardData } from './KanbanCard';
import KanbanCard from './KanbanCard';

export type SortableCardItemProps<T extends KanbanCardData = KanbanCardData> = {
  card: T;
  isActiveCard: boolean;
  density: 'standard' | 'dense';
  /** Posición dentro de la columna. */
  index: number;
  renderCard?: (card: T, options: { isDragging: boolean; index: number; density: 'standard' | 'dense' }) => React.ReactNode;
  renderCardActions?: (card: T) => React.ReactNode;
  onCardClick?: (card: T) => void;
  /** Descripción accesible para lectores de pantalla (por defecto `'tarjeta movible'`). */
  roleDescription?: string;
};

/** Envuelve una tarjeta Kanban con comportamiento arrastrable y ordenable de `dnd-kit`. */
function SortableCardItem<T extends KanbanCardData = KanbanCardData>({
  card,
  isActiveCard,
  density,
  index,
  renderCard,
  renderCardActions,
  onCardClick,
  roleDescription = 'tarjeta movible',
}: SortableCardItemProps<T>) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: card.id,
    attributes: { roleDescription },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isActiveCard ? 0.3 : 1,
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    listeners?.['onKeyDown']?.(event);

    if (event.key === 'Enter' && event.target === event.currentTarget && !isActiveCard) {
      onCardClick?.(card);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-kanban-card-id={card.id}
      {...attributes}
      {...listeners}
      onKeyDown={handleKeyDown}
    >
      {renderCard ? (
        renderCard(card, { isDragging: isActiveCard, index, density })
      ) : (
        <KanbanCard
          card={card}
          density={density}
          index={index}
          animateEntrance={!isActiveCard}
          renderCardActions={renderCardActions}
          onCardClick={onCardClick}
        />
      )}
    </div>
  );
}

export default SortableCardItem;
