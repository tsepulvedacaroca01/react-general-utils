import { cleanRutChars, formatRut } from './formatRut';

const RUT_CHAR = /[0-9kK]/;

export type MaskedRutInput = {
  /** Formatted text to show (`12.345.678-5`). */
  text: string;
  /** Resulting caret position inside `text`. */
  caret: number;
};

function caretAfterChars(text: string, count: number): number {
  if (count <= 0) return 0;

  let seen = 0;

  for (let index = 0; index < text.length; index += 1) {
    if (RUT_CHAR.test(text[index])) seen += 1;
    if (seen === count) return index + 1;
  }

  return text.length;
}

/**
 * Live input mask for a RUT field: formats the input while preserving caret position among
 * digits (not separators). When Backspace deletes only a dot or hyphen, removes the digit
 * immediately to its left instead so Backspace never feels stuck.
 */
export function maskRutInput(next: string, caret: number, previous = ''): MaskedRutInput {
  let raw = next;
  let position = Math.min(Math.max(caret, 0), raw.length);

  const onlySeparatorDeleted =
    raw.length < previous.length && raw.replace(/[^0-9kK]/gi, '') === previous.replace(/[^0-9kK]/gi, '');

  if (onlySeparatorDeleted) {
    for (let index = position - 1; index >= 0; index -= 1) {
      if (RUT_CHAR.test(raw[index])) {
        raw = raw.slice(0, index) + raw.slice(index + 1);
        position = index;
        break;
      }
    }
  }

  const charsBeforeCaret = raw.slice(0, position).replace(/[^0-9kK]/g, '').length;
  const text = formatRut(cleanRutChars(raw));
  const kept = Math.min(charsBeforeCaret, cleanRutChars(text).length);

  return { text, caret: caretAfterChars(text, kept) };
}

export default maskRutInput;
