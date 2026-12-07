const COMBINING_MARKS = /\p{M}/gu;

/** `'Cañería Ñuñoa'` → `'caneria nunoa'`: lowercase and without accents, for diacritic-insensitive matching. */
export default function foldText(text: string): string {
  return text.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase();
}
