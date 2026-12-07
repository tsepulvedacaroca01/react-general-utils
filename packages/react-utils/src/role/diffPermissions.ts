export type PermissionsDiff = {
  /** Present in `current` but not in `original`. */
  added: string[];
  /** Present in `original` but not in `current`. */
  removed: string[];
};

/**
 * Computes added and removed permission identifiers between two lists (order ignored).
 *
 * ```ts
 * diffPermissions(['a', 'b'], ['b', 'c']); // { added: ['c'], removed: ['a'] }
 * ```
 */
export default function diffPermissions(
  original: readonly string[],
  current: readonly string[],
): PermissionsDiff {
  const originalSet = new Set(original);
  const currentSet = new Set(current);

  return {
    added: current.filter((pk) => !originalSet.has(pk)),
    removed: original.filter((pk) => !currentSet.has(pk)),
  };
}
