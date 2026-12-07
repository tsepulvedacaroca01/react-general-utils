export type BoxDimensions = Pick<HTMLElement, 'scrollWidth' | 'clientWidth' | 'scrollHeight' | 'clientHeight'>;

const SLACK_PX = 1;

/** Returns `true` when the box content overflows horizontally or vertically beyond 1px rounding slack. */
export function isBoxTruncated({ scrollWidth, clientWidth, scrollHeight, clientHeight }: BoxDimensions): boolean {
  return scrollWidth > clientWidth + SLACK_PX || scrollHeight > clientHeight + SLACK_PX;
}

/**
 * Returns `true` when `element` or any descendant is truncating its content (ellipsis / line-clamp).
 */
export default function isElementTruncated(element: Element): boolean {
  if (element instanceof HTMLElement && isBoxTruncated(element)) return true;

  return Array.from(element.querySelectorAll<HTMLElement>('*')).some(isBoxTruncated);
}
