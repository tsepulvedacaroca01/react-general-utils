'use client';

import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import SortIcon from '@mui/icons-material/Sort';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import ToggleButton from '@mui/material/ToggleButton';
import Typography from '@mui/material/Typography';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

export type TableOrderingOption = {
  /** Valor enviado como parámetro `ordering` (prefijo `-` indica descendente). */
  value: string;
  label: string;
  direction: 'asc' | 'desc';
};

export type TableOrderingGroup = {
  label: string;
  options: TableOrderingOption[];
};

export type TableOrderingLabels = {
  tooltip?: string;
  heading?: string;
  fallbackActive?: string;
  clear?: string;
};

export type TableOrderingProps = {
  value: string;
  onChange: (value: string) => void;
  groups: TableOrderingGroup[];
  triggerLabels?: Record<string, string>;
  placeholder?: string;
  labels?: TableOrderingLabels;
};

/** Control «Ordenar por» con botón desplegable y opciones agrupadas ascendentes/descendentes. */
function TableOrdering({
  value,
  onChange,
  groups,
  triggerLabels = {},
  placeholder = 'Ordenar por',
  labels,
}: TableOrderingProps) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);
  const hasValue = Boolean(value);

  function handleOpen(e: React.MouseEvent<HTMLElement>) {
    setAnchorEl(e.currentTarget);
  }

  function handleSelect(next: string) {
    onChange(next === value ? '' : next);
    setAnchorEl(null);
  }

  function handleClear() {
    onChange('');
    setAnchorEl(null);
  }

  return (
    <>
      <Tooltip title={labels?.tooltip ?? 'Ordenar resultados'} arrow>
        <ToggleButton
          value="ordering"
          size="small"
          selected={hasValue}
          onClick={handleOpen}
          aria-haspopup="true"
          aria-expanded={open}
          sx={{
            px: 1.5,
            py: 0.5,
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'none',
            border: '1px solid',
            borderColor: hasValue ? 'primary.main' : 'divider',
            color: hasValue ? 'primary.main' : 'text.secondary',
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
          <SortIcon sx={{ fontSize: 14 }} />
          {hasValue ? (triggerLabels[value] ?? labels?.fallbackActive ?? 'Ordenar') : placeholder}
        </ToggleButton>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ paper: { sx: { borderRadius: 2, mt: 0.5, minWidth: 240 } } }}
      >
        <Stack sx={{ p: 1 }}>
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, color: 'text.secondary', px: 1, py: 0.75 }}
          >
            {labels?.heading ?? 'Ordenar por'}
          </Typography>

          {groups.map((group, groupIndex) => (
            <React.Fragment key={group.label}>
              {groupIndex > 0 && <Divider sx={{ my: 0.5, opacity: 0.5 }} />}

              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  color: 'text.secondary',
                  px: 1,
                  py: 0.5,
                  fontSize: '0.69rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  display: 'block',
                }}
              >
                {group.label}
              </Typography>

              {group.options.map((option) => {
                const isSelected = value === option.value;
                return (
                  <ButtonBase
                    key={option.value}
                    onClick={() => handleSelect(option.value)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                      gap: 1,
                      px: 1,
                      py: 0.875,
                      borderRadius: 1,
                      textAlign: 'left',
                      fontSize: '0.8125rem',
                      fontWeight: isSelected ? 700 : 400,
                      color: isSelected ? 'primary.main' : 'text.primary',
                      bgcolor: isSelected
                        ? (t) => alpha(t.palette.primary.main, 0.08)
                        : 'transparent',
                      transition: 'background-color 0.15s',
                      '&:hover': {
                        bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
                      },
                    }}
                  >
                    {option.direction === 'desc' ? (
                      <ArrowDownwardIcon
                        sx={{
                          fontSize: 14,
                          color: isSelected ? 'primary.main' : 'text.disabled',
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <ArrowUpwardIcon
                        sx={{
                          fontSize: 14,
                          color: isSelected ? 'primary.main' : 'text.disabled',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    {option.label}
                  </ButtonBase>
                );
              })}
            </React.Fragment>
          ))}

          {hasValue && (
            <>
              <Divider sx={{ my: 0.5, opacity: 0.5 }} />
              <ButtonBase
                onClick={handleClear}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  px: 1,
                  py: 0.875,
                  borderRadius: 1,
                  fontSize: '0.8125rem',
                  color: 'text.secondary',
                  transition: 'background-color 0.15s, color 0.15s',
                  '&:hover': {
                    bgcolor: (t) => alpha(t.palette.error.main, 0.06),
                    color: 'error.main',
                  },
                }}
              >
                {labels?.clear ?? 'Sin ordenamiento'}
              </ButtonBase>
            </>
          )}
        </Stack>
      </Popover>
    </>
  );
}

export default TableOrdering;
