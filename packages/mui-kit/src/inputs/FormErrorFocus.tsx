'use client';

import Box from '@mui/material/Box';
import { FormikContext, type FormikContextType } from 'formik';
import React from 'react';

const VISUALLY_HIDDEN_SX = {
  border: 0,
  clip: 'rect(0 0 0 0)',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  padding: 0,
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
} as const;

const ALERT_POLL_MS = 200;
const INVALID_SELECTOR =
  'input[aria-invalid="true"], textarea[aria-invalid="true"], [role="combobox"][aria-invalid="true"]';

function getVisibleFieldName(field: HTMLElement): string {
  const label = field.id
    ? field.ownerDocument.querySelector(`label[for="${CSS.escape(field.id)}"]`)
    : null;
  const text = label?.textContent ?? field.getAttribute('aria-label') ?? '';

  return text.replace(/\s*\*\s*$/, '').trim();
}

/** Construye el mensaje anunciado al lector de pantalla cuando falla el envío de un formulario. */
export function describeFormErrors(count: number, firstFieldName: string): string {
  const fields = count === 1 ? 'hay 1 campo con error' : `hay ${count} campos con error`;

  return firstFieldName
    ? `No se pudo enviar: ${fields}. El primero es «${firstFieldName}».`
    : `No se pudo enviar: ${fields}.`;
}

export type FormErrorFocusProps = {
  formatAnnouncement?: (count: number, firstFieldName: string) => string;
};

/**
 * Tras un envío rechazado (Yup o `status.errors`), enfoca el primer campo inválido en orden visual,
 * lo desplaza al centro de la vista y anuncia el resumen por `aria-live="polite"`.
 */
function FormErrorFocus({ formatAnnouncement = describeFormErrors }: FormErrorFocusProps = {}) {
  const formik = React.useContext(
    FormikContext as React.Context<FormikContextType<Record<string, unknown>> | undefined>,
  );
  const regionRef = React.useRef<HTMLDivElement>(null);
  const handledSubmit = React.useRef(0);
  const serverErrorCount = React.useRef(0);
  const [message, setMessage] = React.useState('');

  const submitCount = formik?.submitCount ?? 0;
  const isSubmitting = formik?.isSubmitting ?? false;
  const hasErrors = Boolean(formik && Object.keys(formik.errors).length > 0);
  const serverErrors = (formik?.status as { errors?: unknown } | undefined)?.errors;

  const focusFirstError = React.useCallback(
    function focus(): void {
      if (document.querySelector('.swal2-container')) {
        window.setTimeout(focus, ALERT_POLL_MS);
        return;
      }

      window.requestAnimationFrame(() => {
        const form = regionRef.current?.closest('form');
        const invalid = form
          ? Array.from(form.querySelectorAll<HTMLElement>(INVALID_SELECTOR))
          : [];
        const [first] = invalid;

        if (!first) return;

        first.focus({ preventScroll: true });
        first.scrollIntoView({
          block: 'center',
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        });
        setMessage('');
        window.setTimeout(
          () => setMessage(formatAnnouncement(invalid.length, getVisibleFieldName(first))),
          50,
        );
      });
    },
    [formatAnnouncement],
  );

  React.useEffect(() => {
    if (submitCount > handledSubmit.current && !isSubmitting) {
      handledSubmit.current = submitCount;

      if (hasErrors) focusFirstError();
    }
  }, [submitCount, isSubmitting, hasErrors, focusFirstError]);

  React.useEffect(() => {
    const count =
      serverErrors && typeof serverErrors === 'object'
        ? Object.values(serverErrors).filter(Boolean).length
        : 0;

    if (count > serverErrorCount.current) focusFirstError();
    serverErrorCount.current = count;
  }, [serverErrors, focusFirstError]);

  if (!formik) return null;

  return (
    <Box ref={regionRef} role="status" aria-live="polite" sx={VISUALLY_HIDDEN_SX}>
      {message}
    </Box>
  );
}

export default FormErrorFocus;
