'use client';

import type { TooltipProps as MuiTooltipProps } from '@mui/material/Tooltip';
import MuiTooltip from '@mui/material/Tooltip';
import isElementTruncated from '@tsepulvedacaroca01/react-utils/dom/isElementTruncated';
import type { TooltipSide } from '@tsepulvedacaroca01/react-utils/dom/tooltipAnchorRect';
import tooltipAnchorRect from '@tsepulvedacaroca01/react-utils/dom/tooltipAnchorRect';
import React from 'react';

export type TooltipProps = Omit<
  MuiTooltipProps,
  'open' | 'onOpen' | 'onClose' | 'followCursor' | 'slots' | 'slotProps' | 'PopperProps' | 'children'
> & {
  /** Disparador: un único elemento que reenvía su ref y props. */
  children: React.ReactElement;
  /**
   * Anclaje del tooltip: `pointer` (por defecto) junto al punto de entrada del cursor,
   * o `element` centrado sobre el disparador. Teclado y táctil siempre usan el elemento.
   */
  anchor?: 'pointer' | 'element';
  /** Solo se abre cuando el disparador está truncando su contenido (ellipsis o line-clamp). */
  whenTruncated?: boolean;
  /** Ancho máximo en píxeles. */
  maxWidth?: number;
};

type PointerAnchor = { element: HTMLElement; dx: number; dy: number };

const DEFAULT_MAX_WIDTH = 320;
const CONTROL_SELECTOR = 'button, [role="button"], input, select, textarea, summary';
const VIEWPORT_PADDING_PX = 8;

const POPPER_OPTIONS = {
  modifiers: [
    { name: 'preventOverflow', options: { padding: VIEWPORT_PADDING_PX } },
    { name: 'flip', options: { padding: VIEWPORT_PADDING_PX } },
  ],
};

function getSide(placement: TooltipProps['placement']): TooltipSide {
  return (placement?.split('-')[0] as TooltipSide | undefined) ?? 'top';
}

/**
 * Envoltorio estándar sobre `MuiTooltip`: texto seleccionable y copiable, opaco sobre tablas,
 * anclaje opcional al punto de entrada del puntero y apertura condicional para textos truncados.
 */
function Tooltip({
  children,
  anchor = 'pointer',
  whenTruncated = false,
  maxWidth = DEFAULT_MAX_WIDTH,
  placement = 'top',
  arrow = true,
  enterDelay = 350,
  enterNextDelay = 100,
  leaveDelay = 200,
  enterTouchDelay = 500,
  leaveTouchDelay = 4000,
  ...rest
}: TooltipProps) {
  const [open, setOpen] = React.useState(false);
  const [pointerAnchor, setPointerAnchor] = React.useState<PointerAnchor | null>(null);

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const pointerRef = React.useRef<{ x: number; y: number } | null>(null);
  const suppressedRef = React.useRef(false);
  const holdRef = React.useRef<{ closeRequested: boolean } | null>(null);

  const side = getSide(placement);

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    triggerRef.current = event.currentTarget;
    if (event.pointerType === 'mouse') pointerRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerLeave = () => {
    pointerRef.current = null;
    suppressedRef.current = false;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const isControl =
      event.currentTarget.matches(CONTROL_SELECTOR) ||
      (event.target instanceof Element && Boolean(event.target.closest(CONTROL_SELECTOR)));

    if (event.pointerType === 'mouse' && !isControl) {
      suppressedRef.current = true;
      setOpen(false);
    }
  };

  const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    triggerRef.current = event.currentTarget;
  };

  const handleOpen = (event: React.SyntheticEvent) => {
    if (suppressedRef.current) return;

    const element = triggerRef.current;
    if (whenTruncated && element && !isElementTruncated(element)) return;

    const pointer = pointerRef.current;
    const fromMouse = event.type.startsWith('mouse') || event.type.startsWith('pointer');
    if (anchor === 'pointer' && fromMouse && element && pointer) {
      const { left, top } = element.getBoundingClientRect();
      setPointerAnchor({ element, dx: pointer.x - left, dy: pointer.y - top });
    } else {
      setPointerAnchor(null);
    }
    setOpen(true);
  };

  const handleClose = () => {
    if (holdRef.current) {
      holdRef.current.closeRequested = true;
      return;
    }
    setOpen(false);
  };

  const handlePopperPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;

    const popper = event.currentTarget;
    const hold = { closeRequested: false };
    holdRef.current = hold;

    const release = () => {
      document.removeEventListener('pointerup', release);
      document.removeEventListener('pointercancel', release);
      holdRef.current = null;

      const stillOver = popper.matches(':hover') || triggerRef.current?.matches(':hover');
      if (hold.closeRequested && !stillOver) setOpen(false);
    };
    document.addEventListener('pointerup', release);
    document.addEventListener('pointercancel', release);
  };

  const virtualAnchor = pointerAnchor
    ? {
        contextElement: pointerAnchor.element,
        getBoundingClientRect: () => {
          const box = pointerAnchor.element.getBoundingClientRect();
          return tooltipAnchorRect(
            { x: box.left + pointerAnchor.dx, y: box.top + pointerAnchor.dy },
            box,
            side,
          ) as DOMRect;
        },
      }
    : undefined;

  return (
    <MuiTooltip
      {...rest}
      placement={placement}
      arrow={arrow}
      enterDelay={enterDelay}
      enterNextDelay={enterNextDelay}
      leaveDelay={leaveDelay}
      enterTouchDelay={enterTouchDelay}
      leaveTouchDelay={leaveTouchDelay}
      open={open}
      onOpen={handleOpen}
      onClose={handleClose}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onFocus={handleFocus}
      slotProps={{
        popper: {
          ...(virtualAnchor && { anchorEl: virtualAnchor }),
          popperOptions: POPPER_OPTIONS,
          onPointerDown: handlePopperPointerDown,
        },
        arrow: { sx: { color: 'grey.800' } },
        tooltip: {
          sx: {
            bgcolor: 'grey.800',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: 3,
            maxWidth,
            px: 1.25,
            py: 0.75,
            fontSize: '0.75rem',
            lineHeight: 1.45,
            overflowWrap: 'anywhere',
            userSelect: 'text',
            cursor: 'text',
          },
        },
      }}
    >
      {children}
    </MuiTooltip>
  );
}

export default Tooltip;
