/**
 * @jest-environment jsdom
 */
import copyText from './copyText';

type ClipboardStub = { writeText: jest.Mock };

function setClipboard(clipboard: ClipboardStub | undefined) {
  Object.defineProperty(window.navigator, 'clipboard', { value: clipboard, configurable: true });
}

describe('copyText', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    Reflect.deleteProperty(document, 'execCommand');
    setClipboard(undefined);
  });

  it('copies with the Clipboard API when available', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);

    setClipboard({ writeText });

    await expect(copyText('REF-0000042')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('REF-0000042');
  });

  it('falls back to selecting a hidden field when the API refuses, and cleans up after itself', async () => {
    const execCommand = jest.fn().mockReturnValue(true);

    setClipboard({ writeText: jest.fn().mockRejectedValue(new Error('NotAllowedError')) });
    document.execCommand = execCommand;

    await expect(copyText('hola')).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('falls back when there is no Clipboard API at all', async () => {
    document.execCommand = jest.fn().mockReturnValue(true);

    await expect(copyText('hola')).resolves.toBe(true);
  });

  it('mounts the hidden field inside an open dialog so a focus trap does not steal focus', async () => {
    document.body.innerHTML = '<div role="dialog"><button id="opener">Copiar</button></div>';
    const opener = document.getElementById('opener') as HTMLButtonElement;
    let parentOfField: Element | null = null;

    opener.focus();
    document.execCommand = jest.fn(() => {
      parentOfField = document.querySelector('textarea')?.parentElement ?? null;

      return true;
    });

    await copyText('hola');

    expect((parentOfField as Element | null)?.getAttribute('role')).toBe('dialog');
    expect(document.activeElement).toBe(opener);
  });

  it('returns false when execCommand fails or throws', async () => {
    document.execCommand = jest.fn().mockReturnValue(false);
    await expect(copyText('hola')).resolves.toBe(false);

    document.execCommand = jest.fn(() => {
      throw new Error('blocked');
    });
    await expect(copyText('hola')).resolves.toBe(false);
  });
});
