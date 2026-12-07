'use client';

import CloseIcon from '@mui/icons-material/Close';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';
import type { InputProps } from './TextField';
import TextField from './TextField';

export type UrlSearchFieldProps = Omit<InputProps, 'value' | 'onChange'> & {
  /** Texto de búsqueda confirmado (por ejemplo, desde la URL). */
  value: string;
  /** Se invoca tras la pausa de escritura, al presionar Enter o al vaciar el campo. */
  onSearch: (text: string) => void;
  /** Pausa en milisegundos antes de confirmar la búsqueda (por defecto `300`). */
  delayMs?: number;
  /** Pausa dinámica por texto (tiene prioridad sobre `delayMs`). */
  getDelayMs?: (text: string) => number;
  /** Muestra un botón accesible «×» cuando hay texto ingresado. */
  showClear?: boolean;
  /** Etiqueta del botón limpiar (por defecto `'Limpiar búsqueda'`). */
  clearLabel?: string;
};

const DEFAULT_DELAY_MS = 300;

/**
 * Campo de búsqueda con estado local inmediato y confirmación con debounce,
 * sincronizado con cambios externos de `value` (limpiar filtros, historial de navegación).
 */
function UrlSearchField({
  value,
  onSearch,
  delayMs = DEFAULT_DELAY_MS,
  getDelayMs,
  showClear = false,
  clearLabel = 'Limpiar búsqueda',
  onKeyDown,
  slotProps,
  ...props
}: UrlSearchFieldProps) {
  const [typed, setTyped] = React.useState(value);
  const [agreed, setAgreed] = React.useState(value);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const inputRef = React.useRef<HTMLInputElement>(null);

  if (value !== agreed) {
    setAgreed(value);
    setTyped(value);
  }

  const commit = React.useCallback(
    (text: string) => {
      clearTimeout(timer.current);
      setAgreed(text);
      onSearch(text);
    },
    [onSearch],
  );

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const text = event.target.value;

    setTyped(text);
    clearTimeout(timer.current);

    if (text === '') {
      commit('');

      return;
    }

    timer.current = setTimeout(() => commit(text), getDelayMs ? getDelayMs(text) : delayMs);
  };

  const handleClear = () => {
    setTyped('');
    commit('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter') commit(typed);
    else if (event.key === 'Escape' && typed !== '') {
      event.stopPropagation();
      handleClear();
    }
    onKeyDown?.(event);
  };

  const existingInputSlot =
    typeof slotProps?.input === 'object' && slotProps.input !== null ? slotProps.input : undefined;
  const clearAdornment =
    showClear && typed !== '' ? (
      <InputAdornment position="end">
        <Tooltip title={clearLabel} arrow placement="top">
          <IconButton
            size="small"
            aria-label={clearLabel}
            onClick={handleClear}
            edge="end"
            sx={{ p: 0.35, color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </InputAdornment>
    ) : undefined;

  const mergedSlotProps: InputProps['slotProps'] =
    showClear && clearAdornment
      ? {
          ...slotProps,
          input: {
            ...existingInputSlot,
            endAdornment: clearAdornment,
          },
        }
      : slotProps;

  return (
    <TextField
      {...props}
      inputRef={inputRef}
      withFormik={false}
      value={typed}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      slotProps={mergedSlotProps}
    />
  );
}

export default UrlSearchField;
