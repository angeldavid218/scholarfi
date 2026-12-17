import { getActiveLocale } from './activeLocale'
import { getCatalog } from './catalogs'
import { intlLocaleFor, type Locale } from './locale'

export function formatId(value: number | null | undefined, locale: Locale = getActiveLocale()): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat(intlLocaleFor(locale), { maximumFractionDigits: 0 }).format(value)
}

export function formatAmount(
  value: number | null | undefined,
  locale: Locale = getActiveLocale()
): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat(intlLocaleFor(locale), {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

/** Amount plus localized Credit unit suffix. */
export function formatCreditsWithUnit(
  value: number | null | undefined,
  locale: Locale = getActiveLocale()
): string {
  const n = formatAmount(value, locale)
  if (n === '—') return '—'
  return `${n} ${getCatalog(locale).credits.unitLower}`
}
