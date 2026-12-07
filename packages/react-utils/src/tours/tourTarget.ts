/** CSS selector matching an element annotated with `data-tour="<name>"`. */
export default function tourTarget(name: string): string {
  return `[data-tour="${name}"]`;
}
