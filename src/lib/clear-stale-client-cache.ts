/**
 * Limpia Service Workers y caché del origen tras el rebrand
 * (p. ej. restos de "Immigration for US" / ImmigrationUS).
 * Se ejecuta una vez por navegador; si había un SW activo, lo reemplaza
 * con /sw.js (kill-switch) y recarga.
 */
const MIGRATION_FLAG = 'mardini-rebrand-cleanup-v1'

export async function clearStaleClientCache(): Promise<void> {
  if (typeof window === 'undefined') return

  // No tocar almacenamiento del panel CMS.
  if (window.location.pathname.startsWith('/admin')) return

  try {
    if (window.localStorage.getItem(MIGRATION_FLAG) === '1') {
      // Pasada la migración: asegurar que no quede ningún SW registrado.
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations()
        await Promise.all(regs.map((reg) => reg.unregister()))
      }
      return
    }
  } catch {
    // localStorage puede fallar en modo estricto; seguir con la limpieza.
  }

  let hadServiceWorker = false

  try {
    if ('caches' in window) {
      const keys = await caches.keys()
      await Promise.all(keys.map((key) => caches.delete(key)))
    }
  } catch {
    /* ignore */
  }

  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations()
      hadServiceWorker = registrations.some(
        (reg) => Boolean(reg.active || reg.waiting || reg.installing),
      )

      if (hadServiceWorker) {
        // Sustituye el SW antiguo; /sw.js se auto-desregistra al activarse.
        await navigator.serviceWorker.register('/sw.js', { scope: '/' })
      } else {
        await Promise.all(registrations.map((reg) => reg.unregister()))
      }
    }
  } catch {
    /* ignore */
  }

  try {
    window.sessionStorage.clear()
  } catch {
    /* ignore */
  }

  try {
    window.localStorage.clear()
    window.localStorage.setItem(MIGRATION_FLAG, '1')
  } catch {
    /* ignore */
  }

  if (hadServiceWorker) {
    window.location.reload()
  }
}
