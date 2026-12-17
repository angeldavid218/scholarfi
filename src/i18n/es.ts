/**
 * Back-compat surface for existing `from '../i18n/es'` imports.
 * Prefer `src/i18n` helpers (`getCanonicalCopy`, `getTaskStatusLabel`, etc.).
 */
import { getCatalog } from './catalogs'
import { SUBMISSION_STATUS_KEYS, CREDIT_TOKEN_NAME } from './messages/status'
import type {
  InstitutionStatusKey,
  SubmissionStatusKey,
  TaskStatusKey,
} from './types'

export { SUBMISSION_STATUS_KEYS, CREDIT_TOKEN_NAME }
export type { SubmissionStatusKey, TaskStatusKey, InstitutionStatusKey }

const es = getCatalog('es')

export const CREDITS_COPY = es.credits

/** @deprecated Prefer getCanonicalCopy(locale) */
export const CANONICAL_ES_COPY = es.canonical

/** @deprecated Prefer getTaskStatusLabel(status, locale) */
export const TASK_STATUS_LABELS = es.taskStatus

/** @deprecated Prefer getInstitutionStatusLabel(status, locale) */
export const INSTITUTION_STATUS_LABELS = es.institutionStatus

/** @deprecated Prefer getCryptoWalletsLabel(enabled, locale) */
export const INSTITUTION_CRYPTO_WALLETS_LABELS = es.cryptoWallets

export function getApiErrorEsMessage(code?: string | null): string | null {
  if (!code) return null
  return es.apiErrors[code] ?? null
}
