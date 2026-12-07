/**
 * Derives up to 2 uppercase initials from a display name or fallback string.
 *
 * Examples:
 *   getInitials('Juan Pérez') → 'JP'
 *   getInitials('ana')        → 'A'
 *   getInitials('')           → '?'
 */
function getInitials(name?: string | null, fallback?: string | null): string {
  const source = name?.trim() || fallback?.trim();
  if (!source) return '?';

  const parts = source.split(/\s+/);

  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();

  return parts[0][0]?.toUpperCase() ?? '?';
}

export default getInitials;
