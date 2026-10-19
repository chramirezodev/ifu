/** Imagen OG = logo del menú (header), en PNG para WhatsApp/Facebook. */
export const MARDINI_OG_IMAGE_PATH =
  '/images/Logos/mardini-og.png?v=mardini-header-og-20261019'

const LEGACY_OG_MARKERS = [
  'logo-b8enJ8G7ja5XE9qFUKfkjKGB6mkVnu',
  '/images/Logos/logo.png',
  'Logos/logo.png',
  // Versión anterior del share (no era el logo del menú).
  '/images/Logos/mardini-logo.png',
]

/** Sustituye logos viejos (Immigration For Us) por el de Mardini. */
export function resolveOgImageUrl(raw?: string | null): string {
  const value = (raw || '').trim()
  if (!value) return MARDINI_OG_IMAGE_PATH
  if (LEGACY_OG_MARKERS.some((marker) => value.includes(marker))) {
    return MARDINI_OG_IMAGE_PATH
  }
  return value
}
