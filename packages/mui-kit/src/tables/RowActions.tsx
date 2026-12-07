'use client';

import Stack from '@mui/material/Stack';
import React from 'react';

import type { RowActionGroup, RowActionType } from './RowActionButton';
import RowActionButton from './RowActionButton';
import RowActionsMore from './RowActionsMore';

export type RowActionItem = {
  id: string;
  action: RowActionType;
  label: string;
  menuLabel?: string;
  group?: RowActionGroup;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  href?: string;
  newTab?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  loading?: boolean;
  hidden?: boolean;
  /** Códigos de permiso requeridos (al menos uno) verificados mediante `userPermissions` o `hasPermission`. */
  permissions?: string[];
  /** Marca las acciones principales que permanecen visibles cuando hay más de 3 acciones. */
  primary?: boolean;
};

export type RowActionsProps = {
  items: RowActionItem[];
  rowLabel?: string;
  /** Lista de permisos del usuario actual (sin acoplamiento a Redux). */
  userPermissions?: readonly string[];
  /** Evaluador personalizado de permisos; si se omite, se usa `userPermissions`. */
  hasPermission?: (required: readonly string[]) => boolean;
  /** Componente de enlace inyectado para acciones con `href`. */
  LinkComponent?: React.ElementType;
  moreLabel?: string;
};

export const MAX_VISIBLE_ROW_BUTTONS = 3;
export const MAIN_ROW_ACTIONS = 2;

/** Filtra acciones visibles y resuelve qué botones se muestran en línea vs menú de desborde. */
export function partitionRowActions(
  items: readonly RowActionItem[],
  options: {
    userPermissions?: readonly string[];
    hasPermission?: (required: readonly string[]) => boolean;
  } = {},
): { visible: RowActionItem[]; buttons: RowActionItem[]; hasMenu: boolean } {
  const permissionSet = options.userPermissions ? new Set(options.userPermissions) : null;

  const canSee = (required?: string[]): boolean => {
    if (!required || required.length === 0) return true;
    if (options.hasPermission) return options.hasPermission(required);
    if (!permissionSet) return true;

    return required.some((perm) => permissionSet.has(perm));
  };

  const visible = items.filter((item) => !item.hidden && canSee(item.permissions));
  const hasMenu = visible.length > MAX_VISIBLE_ROW_BUTTONS;

  if (!hasMenu) {
    return { visible, buttons: visible, hasMenu: false };
  }

  const flagged = visible.filter((item) => item.primary).slice(0, MAIN_ROW_ACTIONS);
  const completion = visible
    .filter((item) => !flagged.includes(item))
    .slice(0, MAIN_ROW_ACTIONS - flagged.length);
  const main = new Set([...flagged, ...completion]);
  const buttons = visible.filter((item) => main.has(item));

  return { visible, buttons, hasMenu: true };
}

/**
 * Celda de acciones de fila con tope de 3 botones visibles: hasta 3 botones directos, o
 * 2 acciones principales + botón «Más acciones» con menú agrupado.
 */
function RowActions({
  items,
  rowLabel,
  userPermissions,
  hasPermission,
  LinkComponent,
  moreLabel = 'Más acciones',
}: RowActionsProps) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const { visible, buttons, hasMenu } = partitionRowActions(items, {
    userPermissions,
    hasPermission,
  });

  if (visible.length === 0) return null;

  return (
    <Stack direction="row" spacing={0.25} sx={{ justifyContent: 'center' }}>
      {buttons.map((item) => (
        <RowActionButton
          key={item.id}
          action={item.action}
          label={item.label}
          href={item.href}
          LinkComponent={LinkComponent}
          newTab={item.newTab}
          onClick={item.onClick}
          disabled={item.disabled}
          disabledReason={item.disabledReason}
          loading={item.loading}
        />
      ))}
      {hasMenu && (
        <>
          <RowActionButton
            action="more"
            label={rowLabel ? `${moreLabel} de ${rowLabel}` : moreLabel}
            onClick={(event) => setAnchorEl(event.currentTarget)}
          />
          <RowActionsMore
            anchorEl={anchorEl}
            onClose={() => setAnchorEl(null)}
            items={visible}
            LinkComponent={LinkComponent}
          />
        </>
      )}
    </Stack>
  );
}

export default RowActions;
