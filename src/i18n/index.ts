import { getActiveLocale } from './activeLocale'
import { getCatalog } from './catalogs'
import type { Locale } from './locale'
import { translate, type TParams } from './t'
import type { InstitutionStatusKey, SubmissionStatusKey, TaskStatusKey } from './types'

export type { Locale } from './locale'
export type { SubmissionStatusKey, TaskStatusKey, InstitutionStatusKey } from './types'
export { DEFAULT_LOCALE, LOCALES, isLocale } from './locale'
export { SUBMISSION_STATUS_KEYS, CREDIT_TOKEN_NAME } from './messages/status'
export { translate as translateKey } from './t'
export type { TParams } from './t'

export function t(key: string, params?: TParams, locale: Locale = getActiveLocale()): string {
  return translate(getCatalog(locale).messages, key, params)
}

export function tFor(locale: Locale, key: string, params?: TParams): string {
  return translate(getCatalog(locale).messages, key, params)
}

export function getCreditsCopy(locale: Locale = getActiveLocale()) {
  return getCatalog(locale).credits
}

export function getCanonicalCopy(locale: Locale = getActiveLocale()) {
  return getCatalog(locale).canonical
}

export function getTaskStatusLabel(status: string, locale: Locale = getActiveLocale()): string {
  const labels = getCatalog(locale).taskStatus
  return labels[status as TaskStatusKey] ?? status
}

export function getInstitutionStatusLabel(status: string, locale: Locale = getActiveLocale()): string {
  const labels = getCatalog(locale).institutionStatus
  return labels[status as InstitutionStatusKey] ?? status
}

export function getCryptoWalletsLabel(enabled: boolean, locale: Locale = getActiveLocale()): string {
  return enabled ? getCatalog(locale).cryptoWallets.enabled : getCatalog(locale).cryptoWallets.disabled
}

export function getSubmissionStatusLabel(status: string, locale: Locale = getActiveLocale()): string {
  const labels = getCatalog(locale).canonical.statusLabels
  return labels[status as SubmissionStatusKey] ?? status
}

/** Canonical label when status is known; otherwise API `statusLabelEs` fallback. */
export function resolveSubmissionStatusLabel(
  status: string,
  apiStatusLabel: string,
  locale: Locale = getActiveLocale()
): string {
  const labels = getCatalog(locale).canonical.statusLabels
  if (Object.prototype.hasOwnProperty.call(labels, status)) {
    return labels[status as SubmissionStatusKey]
  }
  return apiStatusLabel
}

export function getRedemptionStatusLabel(status: string, locale: Locale = getActiveLocale()): string {
  const mapped = translate(getCatalog(locale).messages, `redemptionStatus.${status}`)
  return mapped === `redemptionStatus.${status}` ? status : mapped
}

export function getGradeCategoryLabel(category: string, locale: Locale = getActiveLocale()): string {
  const mapped = translate(getCatalog(locale).messages, `gradeCategory.${category}`)
  return mapped === `gradeCategory.${category}` ? category : mapped
}

export function getGradeProgressCategoryLabel(category: string, locale: Locale = getActiveLocale()): string {
  const mapped = translate(getCatalog(locale).messages, `gradeProgress.category.${category}`)
  return mapped === `gradeProgress.category.${category}` ? category : mapped
}

export function getGroupImportFieldLabel(field: string, locale: Locale = getActiveLocale()): string {
  const mapped = translate(getCatalog(locale).messages, `csvImport.fieldLabels.${field}`)
  return mapped === `csvImport.fieldLabels.${field}` ? field : mapped
}

export function getApiErrorMessageForLocale(
  code: string | null | undefined,
  locale: Locale = getActiveLocale()
): string | null {
  if (!code) return null
  return getCatalog(locale).apiErrors[code] ?? null
}

/** @deprecated Prefer getCanonicalCopy() — kept for DemoPage / gradual migration */
export function getCanonicalEsCopy() {
  return getCatalog('es').canonical
}
