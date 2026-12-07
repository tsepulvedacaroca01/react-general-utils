export type TooltipRect = {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  height: number;
};

export type Point = { x: number; y: number };

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';

const TALL_ELEMENT_PX = 64;
const CURSOR_HALF_HEIGHT_PX = 10;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Computes a Popper-compatible virtual anchor rect so tooltips open near the pointer entry point
 * without covering text on short triggers or drifting far away from the cursor on tall cards.
 */
export default function tooltipAnchorRect(
  pointer: Point,
  element: TooltipRect,
  side: TooltipSide = 'top',
): TooltipRect {
  if (side === 'left' || side === 'right') {
    const y = clamp(pointer.y, element.top, element.bottom);

    return { top: y, bottom: y, left: element.left, right: element.right, width: element.width, height: 0 };
  }

  const x = clamp(pointer.x, element.left, element.right);
  const isTall = element.height > TALL_ELEMENT_PX;
  const top = isTall ? Math.max(pointer.y - CURSOR_HALF_HEIGHT_PX, element.top) : element.top;
  const bottom = isTall ? Math.min(pointer.y + CURSOR_HALF_HEIGHT_PX, element.bottom) : element.bottom;

  return { top, bottom, left: x, right: x, width: 0, height: bottom - top };
}
