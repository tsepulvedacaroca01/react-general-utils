/**
 * Resuelve después de que el navegador haya pintado el frame actual, evitando congelar
 * el estado «Dando formato…» antes de iniciar el parseo de archivos pesados.
 */
export default function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });
}
