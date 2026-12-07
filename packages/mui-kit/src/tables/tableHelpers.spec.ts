import { formatFilterDrawerResults } from './FilterDrawer';
import type { RowActionItem } from './RowActions';
import { partitionRowActions } from './RowActions';
import { searchDelayMs } from './TableSearchField';
import { NAME_CELL_SX } from './types';

describe('partitionRowActions', () => {
  const sampleItems: RowActionItem[] = [
    { id: 'view', action: 'quickView', label: 'Vista rápida', primary: true },
    { id: 'edit', action: 'edit', label: 'Editar', permissions: ['item_update'], primary: true },
    { id: 'duplicate', action: 'duplicate', label: 'Duplicar' },
    { id: 'delete', action: 'delete', label: 'Eliminar', permissions: ['item_delete'] },
    { id: 'hidden-item', action: 'archive', label: 'Archivar', hidden: true },
  ];

  it('oculta acciones con hidden o sin permisos requeridos', () => {
    const result = partitionRowActions(sampleItems, { userPermissions: ['item_update'] });

    expect(result.visible.map((i) => i.id)).toEqual(['view', 'edit', 'duplicate']);
    expect(result.hasMenu).toBe(false);
    expect(result.buttons.map((i) => i.id)).toEqual(['view', 'edit', 'duplicate']);
  });

  it('abre menú de desborde cuando hay más de 3 acciones visibles manteniendo las 2 principales', () => {
    const result = partitionRowActions(sampleItems, {
      userPermissions: ['item_update', 'item_delete'],
    });

    expect(result.visible.map((i) => i.id)).toEqual(['view', 'edit', 'duplicate', 'delete']);
    expect(result.hasMenu).toBe(true);
    expect(result.buttons.map((i) => i.id)).toEqual(['view', 'edit']);
  });

  it('admite un callback personalizado hasPermission', () => {
    const result = partitionRowActions(sampleItems, {
      hasPermission: (perms) => perms.includes('item_delete'),
    });

    expect(result.visible.map((i) => i.id)).toEqual(['view', 'duplicate', 'delete']);
    expect(result.hasMenu).toBe(false);
  });
});

describe('table helpers', () => {
  it('ajusta el debounce de búsqueda entre palabra y frase', () => {
    expect(searchDelayMs('codigo')).toBe(300);
    expect(searchDelayMs('dos palabras')).toBe(600);
  });

  it('formatea el texto de resultados del FilterDrawer', () => {
    expect(formatFilterDrawerResults(undefined, true)).toBe('Actualizando resultados…');
    expect(formatFilterDrawerResults(undefined, false)).toBe('Ver resultados');
    expect(formatFilterDrawerResults(1, false)).toBe('Ver 1 resultado');
    expect(formatFilterDrawerResults(1250, false)).toBe('Ver 1.250 resultados');
  });

  it('expone NAME_CELL_SX con ancho elástico', () => {
    expect(NAME_CELL_SX.width).toBe('100%');
    expect(NAME_CELL_SX.maxWidth).toBe(0);
  });
});
