'use client';

import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import ToggleButton from '@mui/material/ToggleButton';
import Typography from '@mui/material/Typography';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

export type TableColumnsMenuItem = {
  id: string;
  label: string;
  visible: boolean;
  canHide: boolean;
};

export type TableColumnsMenuLabels = {
  button?: string;
  heading?: string;
  reset?: string;
  tooltipReorderAndToggle?: string;
  tooltipReorderOnly?: string;
  listAriaLabel?: string;
};

export type TableColumnsMenuProps = {
  items: TableColumnsMenuItem[];
  onToggle?: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onReset: () => void;
  isCustomized: boolean;
  fixedLabel?: string;
  lockedReason?: string;
  labels?: TableColumnsMenuLabels;
};

/** Menú accesible para mostrar, ocultar y reordenar columnas de una tabla mediante botones. */
function TableColumnsMenu({
  items,
  onToggle,
  onMove,
  onReset,
  isCustomized,
  fixedLabel,
  lockedReason = 'Siempre visible',
  labels,
}: TableColumnsMenuProps) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);
  const canHide = Boolean(onToggle);
  const hiddenCount = canHide ? items.filter(({ visible }) => !visible).length : 0;

  return (
    <>
      <Tooltip
        title={
          canHide
            ? (labels?.tooltipReorderAndToggle ?? 'Elegir y ordenar las columnas')
            : (labels?.tooltipReorderOnly ?? 'Ordenar las columnas')
        }
        arrow
      >
        <ToggleButton
          value="columns"
          size="small"
          selected={isCustomized}
          onClick={(event) => setAnchorEl(event.currentTarget)}
          aria-haspopup="true"
          aria-expanded={open}
          sx={{
            px: 1.5,
            py: 0.5,
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'none',
            border: '1px solid',
            borderColor: isCustomized ? 'primary.main' : 'divider',
            color: isCustomized ? 'primary.main' : 'text.secondary',
            gap: 0.75,
            whiteSpace: 'nowrap',
            '&.Mui-selected': {
              color: 'primary.main',
              bgcolor: (t) => alpha(t.palette.primary.main, 0.08),
              borderColor: 'primary.main',
            },
            '&:hover': {
              bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
              borderColor: 'primary.main',
            },
          }}
        >
          <ViewColumnOutlinedIcon sx={{ fontSize: 14 }} />
          {labels?.button ?? 'Columnas'}
          {hiddenCount > 0 ? ` (${hiddenCount} ocultas)` : ''}
        </ToggleButton>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { borderRadius: 2, mt: 0.5, width: 280 } } }}
      >
        <Stack sx={{ p: 1 }}>
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, color: 'text.secondary', px: 1, pt: 0.75 }}
          >
            {labels?.heading ?? 'Columnas'}
          </Typography>
          {fixedLabel && (
            <Typography variant="caption" sx={{ color: 'text.secondary', px: 1, pb: 0.5 }}>
              {fixedLabel} {canHide ? 'siempre se muestran' : 'quedan fijos en su lugar'}.
            </Typography>
          )}

          <Stack
            component="ul"
            aria-label={labels?.listAriaLabel ?? 'Columnas de la tabla'}
            sx={{ listStyle: 'none', m: 0, p: 0 }}
          >
            {items.map((item, index) => (
              <Stack
                key={item.id}
                component="li"
                direction="row"
                sx={{
                  alignItems: 'center',
                  gap: 0.25,
                  pl: 0.25,
                  borderRadius: 1,
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                {onToggle && (
                  <Tooltip title={item.canHide ? '' : lockedReason} arrow placement="left">
                    <span>
                      <Checkbox
                        size="small"
                        checked={item.visible}
                        disabled={!item.canHide}
                        onChange={() => onToggle(item.id)}
                        slotProps={{ input: { 'aria-label': `Mostrar la columna ${item.label}` } }}
                      />
                    </span>
                  </Tooltip>
                )}
                <Typography
                  variant="body2"
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    pl: onToggle ? 0 : 1,
                    color: item.visible ? 'text.primary' : 'text.secondary',
                  }}
                >
                  {item.label}
                </Typography>
                <IconButton
                  size="small"
                  aria-label={`Subir la columna ${item.label}`}
                  disabled={index === 0}
                  onClick={() => onMove(item.id, -1)}
                >
                  <KeyboardArrowUpIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label={`Bajar la columna ${item.label}`}
                  disabled={index === items.length - 1}
                  onClick={() => onMove(item.id, 1)}
                >
                  <KeyboardArrowDownIcon fontSize="small" />
                </IconButton>
              </Stack>
            ))}
          </Stack>

          <Divider sx={{ my: 1 }} />
          <Button
            size="small"
            disabled={!isCustomized}
            onClick={onReset}
            sx={{ alignSelf: 'flex-start', textTransform: 'none', fontSize: '0.75rem' }}
          >
            {labels?.reset ?? 'Restablecer columnas'}
          </Button>
        </Stack>
      </Popover>
    </>
  );
}

export default TableColumnsMenu;
