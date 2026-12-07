import type { PDFDocumentProxy } from 'pdfjs-dist';

export type OutlineEntry = {
  title: string;
  level: number;
  dest: unknown;
};

type RawOutlineItem = { title: string; dest: unknown; items?: RawOutlineItem[] };

const MAX_LEVEL = 3;
const MAX_ENTRIES = 400;

function flatten(items: RawOutlineItem[], level: number, into: OutlineEntry[]): void {
  for (const item of items) {
    if (into.length >= MAX_ENTRIES) return;

    const title = item.title.trim();
    if (title) into.push({ title, level, dest: item.dest });

    if (item.items?.length && level < MAX_LEVEL) flatten(item.items, level + 1, into);
  }
}

/** Carga la tabla de contenidos del PDF como lista plana con niveles de anidamiento. */
export async function loadOutline(pdf: PDFDocumentProxy): Promise<OutlineEntry[]> {
  const outline = (await pdf.getOutline()) as RawOutlineItem[] | null;
  if (!outline?.length) return [];

  const entries: OutlineEntry[] = [];
  flatten(outline, 1, entries);

  return entries;
}

/** Resuelve el destino de una entrada del índice a un número de página (1-based) o `null`. */
export async function resolveOutlinePage(
  pdf: PDFDocumentProxy,
  dest: unknown,
): Promise<number | null> {
  const explicit = typeof dest === 'string' ? await pdf.getDestination(dest) : dest;
  if (!Array.isArray(explicit) || explicit.length === 0) return null;

  const target = explicit[0] as unknown;

  if (typeof target === 'number') return target + 1;

  if (target && typeof target === 'object') {
    const index = await pdf.getPageIndex(
      target as Parameters<PDFDocumentProxy['getPageIndex']>[0],
    );
    return index + 1;
  }

  return null;
}
