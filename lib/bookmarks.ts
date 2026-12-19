/**
 * Bookmarks are stored per-browser only (no backend on a static export), so
 * they never sync across devices. The custom 'bookmarks-changed' event keeps
 * every BookmarkButton on the page in sync with the one that was just clicked.
 */
const STORAGE_KEY = 'bookmarked-posts'
const EVENT_NAME = 'bookmarks-changed'

function readAll(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

function writeAll(paths: string[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(paths))
    window.dispatchEvent(new CustomEvent(EVENT_NAME))
  } catch {
    // localStorage can throw in private browsing with storage disabled; bookmarking
    // just silently has no effect rather than breaking the page.
  }
}

export function getBookmarks(): string[] {
  return readAll()
}

export function isBookmarked(path: string): boolean {
  return readAll().includes(path)
}

export function toggleBookmark(path: string): boolean {
  const current = readAll()
  const next = current.includes(path) ? current.filter((item) => item !== path) : [...current, path]
  writeAll(next)
  return next.includes(path)
}

export function subscribeToBookmarks(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(EVENT_NAME, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(EVENT_NAME, callback)
    window.removeEventListener('storage', callback)
  }
}
