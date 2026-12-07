/**
 * Builds a prefixed key map for URL query state libraries (e.g. `nuqs` `urlKeys`):
 * `prefixUrlKeys(['search', 'page'], 'tab1')` → `{ search: 'tab1_search', page: 'tab1_page' }`.
 */
const prefixUrlKeys = <K extends string>(keys: readonly K[], prefix: string): Record<K, string> =>
  Object.fromEntries(keys.map((key) => [key, `${prefix}_${key}`])) as Record<K, string>;

export default prefixUrlKeys;
