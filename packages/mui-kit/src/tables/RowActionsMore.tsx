'use client';

import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import React from 'react';

import { ROW_ACTION_GROUPS, ROW_ACTIONS } from './RowActionButton';
import type { RowActionItem } from './RowActions';

export type RowActionsMoreProps = {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  items: RowActionItem[];
  LinkComponent?: React.ElementType;
};

/** Menú desplegable agrupado de `RowActions` («Más acciones») con secciones y divisores. */
function RowActionsMore({
  anchorEl,
  onClose,
  items,
  LinkComponent = 'a',
}: RowActionsMoreProps) {
  function renderItem(item: RowActionItem) {
    const { icon: ActionIcon, color, menuLabel } = ROW_ACTIONS[item.action];
    const isDisabled = Boolean(item.disabled) || Boolean(item.loading);
    const linkProps = item.href
      ? {
          component: LinkComponent,
          href: item.href,
          ...((item.newTab ?? item.action === 'external')
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : {}),
        }
      : {};

    return (
      <MenuItem
        key={item.id}
        disabled={isDisabled}
        onClick={(event: React.MouseEvent<HTMLElement>) => {
          item.onClick?.(event);
          onClose();
        }}
        {...linkProps}
      >
        <ListItemIcon>
          {item.loading ? (
            <CircularProgress size={16} thickness={5} color="inherit" />
          ) : (
            <ActionIcon
              fontSize="small"
              sx={{ color: color === 'default' ? 'action.active' : `${color}.main` }}
            />
          )}
        </ListItemIcon>
        <ListItemText
          secondary={item.disabled && item.disabledReason ? item.disabledReason : undefined}
        >
          {item.menuLabel ?? menuLabel}
        </ListItemText>
      </MenuItem>
    );
  }

  const children = ROW_ACTION_GROUPS.flatMap((group) => {
    const inGroup = items.filter(
      (item) => (item.group ?? ROW_ACTIONS[item.action].group) === group,
    );

    return inGroup.length === 0 ? [] : [group, ...inGroup];
  }).map((entry, index) =>
    typeof entry === 'string'
      ? index === 0
        ? null
        : <Divider key={`row-actions-divider-${entry}`} />
      : renderItem(entry),
  );

  return (
    <Menu
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 220 } } }}
    >
      {children}
    </Menu>
  );
}

export default RowActionsMore;
