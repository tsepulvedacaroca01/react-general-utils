/** Human-readable elapsed days label in Spanish (`Hoy`, `Hace 1 día`, `Hace N días`). */
function getATimeAgoText(created: Date, now: Date = new Date()): string {
  const diff = Math.max(0, Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24)));

  return diff === 0 ? 'Hoy' : `Hace ${diff} día${diff > 1 ? 's' : ''}`;
}

export default getATimeAgoText;
