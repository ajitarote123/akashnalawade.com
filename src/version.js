import { ASSET_VERSIONS, SITE_VERSION } from 'virtual:site-version'

export { ASSET_VERSIONS, SITE_VERSION }

/**
 * Append a deterministic content-hash ?v= query string to local static assets
 * (images, PDFs, SVGs) so updated files bust browser and CDN caches immediately.
 */
export function assetUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl
  if (/^(https?:)?\/\/|^(data:|mailto:|tel:|javascript:)/i.test(rawUrl)) return rawUrl

  const [beforeHash, hashPart] = rawUrl.split('#')
  const [pathname, queryPart] = beforeHash.split('?')
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`
  const ver = ASSET_VERSIONS[normalizedPath] || SITE_VERSION
  if (!ver) return rawUrl

  const params = new URLSearchParams(queryPart || '')
  params.set('v', ver)
  const rebuilt = `${pathname}?${params.toString()}`
  return hashPart !== undefined ? `${rebuilt}#${hashPart}` : rebuilt
}

const RELOAD_STORAGE_KEY = 'an_version_reload'
const CHECK_THROTTLE_MS = 30_000

/**
 * Poll /version.json (uncached) on initial load, bfcache restore, and tab focus
 * so returning visitors or suspended tabs automatically pick up newly published builds.
 */
export function startVersionWatcher() {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return () => {}

  let lastCheckedAt = 0
  let inFlight = false
  let pendingReloadVersion = null

  const tryReload = (remoteVersion) => {
    if (!remoteVersion || remoteVersion === SITE_VERSION) return

    // Avoid interrupting a visitor actively using the video, booking, or portrait lightbox modal
    if (document.querySelector('.modal-backdrop, .lightbox-backdrop')) {
      pendingReloadVersion = remoteVersion
      return
    }

    try {
      if (window.sessionStorage.getItem(RELOAD_STORAGE_KEY) === remoteVersion) {
        return
      }
      window.sessionStorage.setItem(RELOAD_STORAGE_KEY, remoteVersion)
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }

    window.location.reload()
  }

  const checkForUpdate = async (force = false) => {
    const now = Date.now()
    if (!force && now - lastCheckedAt < CHECK_THROTTLE_MS) return
    if (inFlight) return

    if (pendingReloadVersion) {
      tryReload(pendingReloadVersion)
      return
    }

    inFlight = true
    lastCheckedAt = now
    try {
      const res = await fetch(`/version.json?t=${now}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      })
      if (!res.ok) return
      const data = await res.json()
      if (data && typeof data.version === 'string' && data.version !== SITE_VERSION) {
        tryReload(data.version)
      }
    } catch {
      // Ignore transient offline/network errors
    } finally {
      inFlight = false
    }
  }

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      checkForUpdate(false)
    }
  }

  const onPageShow = (event) => {
    if (event.persisted) {
      checkForUpdate(true)
    }
  }

  const onPreloadError = () => {
    checkForUpdate(true)
  }

  window.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pageshow', onPageShow)
  window.addEventListener('vite:preloadError', onPreloadError)

  checkForUpdate(true)

  return () => {
    window.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pageshow', onPageShow)
    window.removeEventListener('vite:preloadError', onPreloadError)
  }
}
