export const LOCALES = ['es', 'en'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'es'

export const LOCALE_STORAGE_KEY = 'scholarfi.locale'

export function isLocale(value: unknown): value is Locale {
  return value === 'es' || value === 'en'
}

export function readStoredLocale(): Locale {
  try {
    const raw = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isLocale(raw)) return raw
  } catch {
    // ignore storage failures (private mode, SSR, etc.)
  }
  return DEFAULT_LOCALE
}

export function writeStoredLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // ignore storage failures
  }
}

export function intlLocaleFor(locale: Locale): string {
  return locale === 'en' ? 'en-US' : 'es-MX'
}
