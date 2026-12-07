'use client';

import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import TuneIcon from '@mui/icons-material/Tune';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';
import type { FilterDrawerLabels } from './FilterDrawer';
import FilterDrawer from './FilterDrawer';
import { FilterPlacementContext } from './filterPlacement';
import useFilterRowOverflow, {
  FILTER_ITEM_PROPS,
  FILTER_MORE_PROPS,
} from './useFilterRowOverflow';

function flattenChildren(children: React.ReactNode, keyPrefix = ''): React.ReactElement[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement(child)) return [];

    const key = `${keyPrefix}${String(child.key)}`;
    if (child.type === React.Fragment) {
      const { children: nested } = child.props as { children?: React.ReactNode };

      return flattenChildren(nested, `${key}/`);
    }

    return [React.cloneElement(child, { key })];
  });
}

export type MoreFiltersConfig = {
  filters: React.ReactNode;
  count: number;
};

export type FilterDrawerConfig = {
  /** Encabezado del drawer móvil (por defecto «Filtros»). */
  title?: string;
  resultsCount?: number;
  isCountingResults?: boolean;
  inlineFilters?: boolean;
  labels?: FilterDrawerLabels;
};

export type TableFilterBarLabels = {
  moreFilters?: string;
  mobileFilters?: string;
  clearAll?: string;
  clearAllTooltip?: string;
};

export type TableFilterBarProps = {
  search?: React.ReactNode;
  mainFilters?: React.ReactNode;
  moreFilters?: MoreFiltersConfig;
  booleanFilters?: React.ReactNode;
  filtersTrailingSlot?: React.ReactNode;
  hasActiveFilters?: boolean;
  onClearAll?: () => void;
  drawer?: FilterDrawerConfig;
  labels?: TableFilterBarLabels;
};

const VISIBLE_ITEM_SX: SxProps<Theme> = { display: 'flex', flexShrink: 0 };

const HIDDEN_ITEM_SX: SxProps<Theme> = {
  display: 'flex',
  position: 'absolute',
  top: 0,
  left: 0,
  width: 'max-content',
  visibility: 'hidden',
  pointerEvents: 'none',
};

const MOBILE_SEARCH_SX: SxProps<Theme> = {
  display: 'flex',
  flex: '1 1 0',
  minWidth: 0,
  '& > .MuiBox-root': { flex: '1 1 auto', maxWidth: 'none' },
};
const DESKTOP_SEARCH_SX: SxProps<Theme> = { display: 'contents' };

const POPOVER_TRIGGERS_SX: SxProps<Theme> = {
  '& .MuiToggleButton-root': { width: '100%', justifyContent: 'flex-start' },
};

type FiltersButtonProps = {
  label: string;
  count: number;
  open: boolean;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

function FiltersButton({ label, count, open, onClick }: FiltersButtonProps) {
  return (
    <Badge
      badgeContent={count}
      color="primary"
      sx={{ '& .MuiBadge-badge': { fontSize: '0.65rem', height: 16, minWidth: 16 } }}
    >
      <Button
        size="small"
        variant={count > 0 ? 'contained' : 'outlined'}
        color="primary"
        aria-haspopup="dialog"
        aria-expanded={open}
        startIcon={<TuneIcon sx={{ fontSize: '1rem' }} />}
        onClick={onClick}
        sx={{ textTransform: 'none', fontSize: '0.75rem', fontWeight: 600, whiteSpace: 'nowrap' }}
      >
        {label}
      </Button>
    </Badge>
  );
}

/**
 * Barra de filtros adaptable de una sola línea en escritorio con desbordamiento automático
 * hacia «Más filtros» y hoja inferior (`FilterDrawer`) en pantallas móviles.
 */
function TableFilterBar({
  search,
  mainFilters,
  moreFilters,
  booleanFilters,
  filtersTrailingSlot,
  hasActiveFilters = false,
  onClearAll,
  drawer,
  labels,
}: TableFilterBarProps) {
  const isMobile = useMediaQuery<Theme>((theme) => theme.breakpoints.down('sm'));
  const [moreAnchor, setMoreAnchor] = React.useState<HTMLElement | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const isMoreOpen = Boolean(moreAnchor) && !isMobile;

  const mainItems = flattenChildren(mainFilters, 'main:');
  const booleanItems = flattenChildren(booleanFilters, 'boolean:');
  const items = [...mainItems, ...booleanItems];

  const { rowRef, visibleCount, hiddenActiveCount } = useFilterRowOverflow(
    items.map((item) => item.key).join('|'),
    Boolean(moreFilters),
    isMoreOpen,
  );
  const hiddenItems = items.slice(visibleCount);
  const appliedOutsideRow = hiddenActiveCount + (moreFilters?.count ?? 0);
  const hasMore = hiddenItems.length > 0 || Boolean(moreFilters);
  const hasFilters = items.length > 0 || Boolean(moreFilters);

  const moreLabel = labels?.moreFilters ?? 'Más filtros';
  const mobileLabel = labels?.mobileFilters ?? 'Filtros';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
      {search && <Box sx={isMobile ? MOBILE_SEARCH_SX : DESKTOP_SEARCH_SX}>{search}</Box>}

      <Box
        ref={rowRef}
        sx={
          isMobile
            ? { position: 'relative', width: 0, flex: '0 0 0', overflow: 'hidden' }
            : {
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                flex: '1 1 0',
                minWidth: 0,
                overflow: 'hidden',
                py: 1,
                my: -1,
                pr: 1,
                mr: -1,
              }
        }
      >
        {items.map((item, index) => {
          const isHidden = isMobile || index >= visibleCount;

          return (
            <Box
              key={item.key}
              {...FILTER_ITEM_PROPS}
              inert={isHidden || undefined}
              sx={isHidden ? HIDDEN_ITEM_SX : VISIBLE_ITEM_SX}
            >
              {item}
            </Box>
          );
        })}

        {!isMobile && (
          <Box
            {...FILTER_MORE_PROPS}
            inert={!hasMore || undefined}
            sx={hasMore ? VISIBLE_ITEM_SX : HIDDEN_ITEM_SX}
          >
            <FiltersButton
              label={moreLabel}
              count={appliedOutsideRow}
              open={isMoreOpen}
              onClick={(event) => setMoreAnchor(event.currentTarget)}
            />
          </Box>
        )}
      </Box>

      {isMobile && hasFilters && (
        <Box sx={{ flexShrink: 0 }}>
          <FiltersButton
            label={mobileLabel}
            count={appliedOutsideRow}
            open={isDrawerOpen}
            onClick={() => setIsDrawerOpen(true)}
          />
        </Box>
      )}

      {filtersTrailingSlot && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          {filtersTrailingSlot}
        </Box>
      )}

      {!isMobile && hasActiveFilters && onClearAll && (
        <Tooltip title={labels?.clearAllTooltip ?? 'Limpiar todos los filtros'} arrow>
          <Button
            size="small"
            variant="outlined"
            color="error"
            startIcon={<FilterAltOffIcon sx={{ fontSize: 14 }} />}
            onClick={onClearAll}
            sx={{
              flexShrink: 0,
              textTransform: 'none',
              fontSize: '0.75rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {labels?.clearAll ?? 'Limpiar filtros'}
          </Button>
        </Tooltip>
      )}

      <Popover
        open={isMoreOpen}
        anchorEl={moreAnchor}
        onClose={() => setMoreAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              width: 300,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 4,
            },
          },
        }}
      >
        <Stack spacing={1.5} sx={{ p: 2, ...POPOVER_TRIGGERS_SX }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {moreLabel}
          </Typography>
          {hiddenItems}
          {hiddenItems.length > 0 && moreFilters && <Divider />}
          {moreFilters?.filters}
        </Stack>
      </Popover>

      {isMobile && hasFilters && (
        <FilterDrawer
          open={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          title={drawer?.title ?? mobileLabel}
          activeCount={appliedOutsideRow}
          onReset={hasActiveFilters ? onClearAll : undefined}
          resultsCount={drawer?.resultsCount}
          isCountingResults={drawer?.isCountingResults}
          labels={drawer?.labels}
        >
          {drawer?.inlineFilters ? (
            <FilterPlacementContext.Provider value="drawer">
              {mainItems}
              {moreFilters?.filters}
              {booleanItems}
            </FilterPlacementContext.Provider>
          ) : (
            <Stack spacing={1.5} sx={{ px: 2.5, py: 1.5 }}>
              {mainItems}
              {moreFilters?.filters}
              {booleanItems}
            </Stack>
          )}
        </FilterDrawer>
      )}
    </Box>
  );
}

export default TableFilterBar;
