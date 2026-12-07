import {
  applyColumnPreferences,
  parseColumnPreferences,
  toColumnPreferences,
} from './columnPreferences';

type Id = 'favorite' | 'code' | 'name' | 'type' | 'region' | 'amount' | 'deadline' | 'status' | 'actions';

const COLUMNS: Id[] = ['favorite', 'code', 'name', 'type', 'region', 'amount', 'deadline', 'status', 'actions'];
const RULES = {
  fixed: new Set<Id>(['favorite', 'code', 'name', 'actions']),
  alwaysVisible: new Set<Id>(['deadline']),
  defaultHidden: new Set<Id>(['type', 'region']),
};

describe('applyColumnPreferences', () => {
  it('starts with defaultHidden columns off and the rest in default order', () => {
    const layout = applyColumnPreferences(COLUMNS, RULES, null);

    expect(layout.visible).toEqual(['favorite', 'code', 'name', 'amount', 'deadline', 'status', 'actions']);
    expect(layout.configurable).toEqual([
      { id: 'type', visible: false, canHide: true },
      { id: 'region', visible: false, canHide: true },
      { id: 'amount', visible: true, canHide: true },
      { id: 'deadline', visible: true, canHide: false },
      { id: 'status', visible: true, canHide: true },
    ]);
  });

  it('applies saved order and visibility while keeping fixed columns in their slots', () => {
    const layout = applyColumnPreferences(COLUMNS, RULES, {
      order: ['deadline', 'region', 'status', 'amount', 'type'],
      hidden: ['amount', 'type'],
    });

    expect(layout.visible).toEqual(['favorite', 'code', 'name', 'deadline', 'region', 'status', 'actions']);
  });

  it('never hides an always-visible column', () => {
    const layout = applyColumnPreferences(COLUMNS, RULES, {
      order: ['type', 'region', 'amount', 'deadline', 'status'],
      hidden: ['deadline'],
    });

    expect(layout.visible).toContain('deadline');
  });

  it('inserts newly added columns at their default slot with default visibility', () => {
    const layout = applyColumnPreferences(COLUMNS, RULES, {
      order: ['status', 'type', 'amount', 'deadline'],
      hidden: [],
    });

    expect(layout.configurable.map(({ id }) => id)).toEqual(['status', 'type', 'region', 'amount', 'deadline']);
    expect(layout.configurable.find(({ id }) => id === 'region')?.visible).toBe(false);
  });

  it('ignores saved columns that no longer exist', () => {
    const layout = applyColumnPreferences(COLUMNS, RULES, {
      order: ['gone', 'type', 'region', 'amount', 'deadline', 'status'],
      hidden: ['gone'],
    });

    expect(layout.visible).toEqual(['favorite', 'code', 'name', 'type', 'region', 'amount', 'deadline', 'status', 'actions']);
  });

  it('round-trips through toColumnPreferences', () => {
    const { configurable } = applyColumnPreferences(COLUMNS, RULES, null);
    const again = applyColumnPreferences(COLUMNS, RULES, toColumnPreferences(configurable));

    expect(again.configurable).toEqual(configurable);
  });
});

describe('parseColumnPreferences', () => {
  it('parses valid JSON preferences and rejects invalid inputs', () => {
    expect(parseColumnPreferences('{"order":["a"],"hidden":[]}')).toEqual({ order: ['a'], hidden: [] });
    expect(parseColumnPreferences('not json')).toBeNull();
    expect(parseColumnPreferences('{"order":"a","hidden":[]}')).toBeNull();
    expect(parseColumnPreferences('null')).toBeNull();
  });
});
