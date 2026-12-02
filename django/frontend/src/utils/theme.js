// Tiny theme manager — reads the 'theme' key out of beyond_prefs localStorage,
// applies a .dark class on <html>, and listens for OS changes when set to 'system'.

const KEY = 'beyond_prefs'
const mql = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

export function getTheme() {
  try { return (JSON.parse(localStorage.getItem(KEY) || '{}').theme) || 'light' }
  catch { return 'light' }
}

export function setTheme(theme /* 'light' | 'dark' | 'system' */) {
  try {
    const prefs = JSON.parse(localStorage.getItem(KEY) || '{}')
    prefs.theme = theme
    localStorage.setItem(KEY, JSON.stringify(prefs))
  } catch {}
  apply()
}

export function apply() {
  const theme = getTheme()
  const wantDark = theme === 'dark' || (theme === 'system' && mql?.matches)
  document.documentElement.classList.toggle('dark', !!wantDark)
}

export function initTheme() {
  apply()
  if (mql) {
    const handler = () => { if (getTheme() === 'system') apply() }
    mql.addEventListener?.('change', handler)
  }
}
