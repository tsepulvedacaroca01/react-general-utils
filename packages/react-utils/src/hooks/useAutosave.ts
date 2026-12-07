'use client';

import React from 'react';

export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export const AUTOSAVE_DEBOUNCE_MS = 900;

/**
 * Hook genérico de autoguardado con debounce: agrupa cambios en `scheduleSave`, ofrece
 * `flush`/`cancel` para `onBlur`/desmontaje y `saveNow` para guardar de inmediato.
 * Si el componente se desmonta con un valor pendiente, lo envía antes de salir para evitar
 * pérdida de datos.
 */
export function useAutosave<T>(
  onSave: (value: T) => Promise<boolean>,
  debounceMs: number = AUTOSAVE_DEBOUNCE_MS,
  resetAfterMs = 2400,
) {
  const [status, setStatus] = React.useState<AutosaveStatus>('idle');
  const debounceTimerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pendingRef = React.useRef<{ value: T } | null>(null);
  const onSaveRef = React.useRef(onSave);

  React.useEffect(() => {
    onSaveRef.current = onSave;
  }, [onSave]);

  const scheduleReset = () => {
    clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setStatus('idle'), resetAfterMs);
  };

  const commit = async (value: T) => {
    clearTimeout(resetTimerRef.current);
    setStatus('saving');
    const ok = await onSaveRef.current(value);
    setStatus(ok ? 'saved' : 'error');
    scheduleReset();
  };

  const cancel = () => {
    clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = undefined;
    pendingRef.current = null;
  };

  const flush = () => {
    if (debounceTimerRef.current === undefined) return;
    clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = undefined;
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (pending) void commit(pending.value);
  };

  const scheduleSave = (value: T) => {
    setStatus('saving');
    pendingRef.current = { value };
    clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = undefined;
      const pending = pendingRef.current;
      pendingRef.current = null;
      if (pending) void commit(pending.value);
    }, debounceMs);
  };

  const saveNow = async (value: T) => {
    clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = undefined;
    pendingRef.current = null;
    await commit(value);
  };

  React.useEffect(
    () => () => {
      clearTimeout(debounceTimerRef.current);
      clearTimeout(resetTimerRef.current);
      const pending = pendingRef.current;
      pendingRef.current = null;
      if (pending) void onSaveRef.current(pending.value);
    },
    [],
  );

  return { status, scheduleSave, flush, cancel, saveNow };
}
