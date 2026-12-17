import type { Locale } from './locale'

export type SubmissionStatusKey =
  | 'pending'
  | 'validated'
  | 'rejected_by_teacher'
  | 'approved'
  | 'rejected_by_admin'

export type TaskStatusKey = 'active' | 'closed'
export type InstitutionStatusKey = 'draft' | 'active' | 'inactive'

export interface CreditsCopy {
  unitLower: string
  unitTitle: string
}

export interface CanonicalCopy {
  governanceTitle: string
  governanceHint: string
  statusLabels: Record<SubmissionStatusKey, string>
  statusHints: Record<SubmissionStatusKey, string>
  statusIcons: Record<SubmissionStatusKey, string>
}

/** Nested string dictionary; leaves are translatable strings. */
export type MessageTree = { [key: string]: string | MessageTree }

export interface LocaleCatalog {
  creditTokenName: string
  credits: CreditsCopy
  canonical: CanonicalCopy
  taskStatus: Record<TaskStatusKey, string>
  institutionStatus: Record<InstitutionStatusKey, string>
  cryptoWallets: { enabled: string; disabled: string }
  apiErrors: Record<string, string>
  messages: MessageTree
}

export type CatalogByLocale = Record<Locale, LocaleCatalog>
