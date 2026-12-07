/** User-saved column ordering and visibility preferences for a table. */
export type ColumnPreferences = {
  /** Every configurable column known when preferences were saved, in chosen order. */
  order: string[];
  hidden: string[];
};

export type ColumnPreferenceRules<Id extends string> = {
  /** Always shown in their default slots and omitted from the configuration menu. */
  fixed: ReadonlySet<Id>;
  /** Listed and reorderable, but cannot be hidden. */
  alwaysVisible?: ReadonlySet<Id>;
  /** Hidden by default until the user enables them. */
  defaultHidden?: ReadonlySet<Id>;
};

export type ConfigurableColumn<Id extends string> = { id: Id; visible: boolean; canHide: boolean };

export type ColumnLayout<Id extends string> = {
  /** Columns to render, in order. */
  visible: Id[];
  /** Columns shown in the customization menu, in their current order. */
  configurable: ConfigurableColumn<Id>[];
};

/**
 * Applies saved user preferences onto a table's default `columns` while preserving fixed slots,
 * enforcing `alwaysVisible`, and inserting newly introduced columns in their natural default slot.
 */
export function applyColumnPreferences<Id extends string>(
  columns: readonly Id[],
  rules: ColumnPreferenceRules<Id>,
  preferences: ColumnPreferences | null,
): ColumnLayout<Id> {
  const configurableIds = columns.filter((id) => !rules.fixed.has(id));
  const known = new Set(preferences?.order ?? []);
  const rank = new Map((preferences?.order ?? []).map((id, index) => [id, index]));

  const ordered: Id[] = configurableIds
    .filter((id) => known.has(id))
    .sort((a, b) => rank.get(a)! - rank.get(b)!);

  configurableIds.forEach((id, defaultIndex) => {
    if (known.has(id)) return;

    const previousKnown = configurableIds
      .slice(0, defaultIndex)
      .reverse()
      .find((other) => ordered.includes(other));

    ordered.splice(previousKnown ? ordered.indexOf(previousKnown) + 1 : 0, 0, id);
  });

  const isVisible = (id: Id) => {
    if (rules.alwaysVisible?.has(id)) return true;
    if (known.has(id)) return !preferences!.hidden.includes(id);

    return !rules.defaultHidden?.has(id);
  };

  const queue = [...ordered];
  const arranged = columns.map((id) => (rules.fixed.has(id) ? id : (queue.shift() as Id)));

  return {
    visible: arranged.filter((id) => rules.fixed.has(id) || isVisible(id)),
    configurable: ordered.map((id) => ({ id, visible: isVisible(id), canHide: !rules.alwaysVisible?.has(id) })),
  };
}

/** Converts the current configurable menu state back into persistable `ColumnPreferences`. */
export function toColumnPreferences<Id extends string>(configurable: ConfigurableColumn<Id>[]): ColumnPreferences {
  return {
    order: configurable.map(({ id }) => id),
    hidden: configurable.filter(({ visible }) => !visible).map(({ id }) => id),
  };
}

/** Parses persisted JSON preferences; returns `null` if malformed or invalid shape. */
export function parseColumnPreferences(raw: string): ColumnPreferences | null {
  try {
    const value: unknown = JSON.parse(raw);
    const isStringArray = (list: unknown): list is string[] =>
      Array.isArray(list) && list.every((item) => typeof item === 'string');

    if (typeof value !== 'object' || value === null) return null;

    const { order, hidden } = value as Record<string, unknown>;

    return isStringArray(order) && isStringArray(hidden) ? { order, hidden } : null;
  } catch {
    return null;
  }
}
