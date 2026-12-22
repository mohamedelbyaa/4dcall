export const PAGE_SIZE = 10;

/** One page of a list. A page number past the end (a shared link, a deleted row) shows the last page. */
export function paginate<T>(list: T[], page: number) {
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * PAGE_SIZE;
  const rows = list.slice(start, start + PAGE_SIZE);
  return {
    rows,
    page: current,
    pageCount,
    from: rows.length ? start + 1 : 0,
    to: start + rows.length,
  };
}

/** Sorted distinct values for a filter menu. */
export function valuesOf<T>(list: T[], pick: (item: T) => string | string[]): string[] {
  return [...new Set(list.flatMap(pick))].filter(Boolean).sort((a, b) => a.localeCompare(b));
}

/** A server list with locally saved records on top: new ones first, edited ones in place. */
export function withSaved<T extends { id: string }>(list: T[], saved: Record<string, T>): T[] {
  const known = new Set(list.map((item) => item.id));
  const added = Object.values(saved).filter((item) => !known.has(item.id));
  return [...added.reverse(), ...list.map((item) => saved[item.id] ?? item)];
}
