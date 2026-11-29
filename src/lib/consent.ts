/**
 * The visitor's cookie choice. It is kept only in their own browser (localStorage) under one key.
 * 'granted' = analytics allowed, 'denied' = analytics refused, null = not chosen yet (the banner is shown).
 */
export type Consent = 'granted' | 'denied'

const KEY = 'printribe-consent'

/** Sent when the footer's "Cookie settings" button is pressed, to reopen the banner. */
export const OPEN_COOKIE_SETTINGS = 'open-cookie-settings'

export const getConsent = (): Consent | null => {
  try {
    const v = window.localStorage.getItem(KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

export const saveConsent = (value: Consent) => {
  try {
    window.localStorage.setItem(KEY, value)
  } catch {
    // Private windows can block storage. The choice then only lasts until the page is closed.
  }
}

/** Pages with private links or personal details. Analytics tools are kept off them. */
const PRIVATE_PATHS = ['/order', '/account', '/checkout', '/print']

export const isPrivatePage = (pathname: string, search: string) => {
  if (PRIVATE_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))) return true
  const q = new URLSearchParams(search)
  return q.has('t') || q.has('d') || q.has('token') // links that carry a private token
}

/** Removes the cookies the analytics tools set, for when someone withdraws consent. */
export const clearAnalyticsCookies = () => {
  const names = document.cookie.split(';').map((c) => c.split('=')[0].trim())
  const host = window.location.hostname
  const domains = [host, '.' + host, '.' + host.replace(/^www\./, '')]
  names
    .filter((n) => /^(_ga|_gid|_gat|_clck|_clsk|CLID|ANONCHK|MR|MUID|SM)/.test(n))
    .forEach((n) => {
      document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
      domains.forEach((d) => {
        document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${d}`
      })
    })
}
