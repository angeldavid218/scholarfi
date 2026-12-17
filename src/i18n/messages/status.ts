import type { CanonicalCopy, CreditsCopy } from '../types'

export const SUBMISSION_STATUS_KEYS = [
  'pending',
  'validated',
  'rejected_by_teacher',
  'approved',
  'rejected_by_admin',
] as const

export const CREDIT_TOKEN_NAME = 'Credit'

export const creditsEs: CreditsCopy = {
  unitLower: 'créditos',
  unitTitle: 'Créditos',
}

export const creditsEn: CreditsCopy = {
  unitLower: 'credits',
  unitTitle: 'Credits',
}

export const canonicalEs: CanonicalCopy = {
  governanceTitle: 'Flujo unificado de decisiones para estudiante, docente y administracion.',
  governanceHint: 'Todos los estados usan etiquetas canonicas centralizadas en src/i18n.',
  statusLabels: {
    pending: 'Pendiente de validacion docente',
    validated: 'Validada por docente',
    rejected_by_teacher: 'Rechazada por docente',
    approved: 'Aprobada por administracion escolar',
    rejected_by_admin: 'Rechazada por administracion escolar',
  },
  statusHints: {
    pending: 'Esperando revision inicial del docente asignado.',
    validated: 'Lista para decision final de administracion escolar.',
    rejected_by_teacher: 'La evidencia fue rechazada por docente con comentario.',
    approved: 'Aprobada: listo para acreditar Credit en la cuenta del estudiante.',
    rejected_by_admin: 'Rechazada en control final de administracion escolar.',
  },
  statusIcons: {
    pending: '⏳',
    validated: '✅',
    rejected_by_teacher: '⚠️',
    approved: '🎉',
    rejected_by_admin: '⛔',
  },
}

export const canonicalEn: CanonicalCopy = {
  governanceTitle: 'Unified decision flow for student, teacher, and school administration.',
  governanceHint: 'All statuses use canonical labels centralized in src/i18n.',
  statusLabels: {
    pending: 'Pending teacher validation',
    validated: 'Validated by teacher',
    rejected_by_teacher: 'Rejected by teacher',
    approved: 'Approved by school administration',
    rejected_by_admin: 'Rejected by school administration',
  },
  statusHints: {
    pending: 'Waiting for the assigned teacher’s initial review.',
    validated: 'Ready for final school administration decision.',
    rejected_by_teacher: 'Evidence was rejected by the teacher with a comment.',
    approved: 'Approved: ready to credit Credit to the student account.',
    rejected_by_admin: 'Rejected in final school administration review.',
  },
  statusIcons: {
    pending: '⏳',
    validated: '✅',
    rejected_by_teacher: '⚠️',
    approved: '🎉',
    rejected_by_admin: '⛔',
  },
}

export const taskStatusEs = {
  active: 'Activa',
  closed: 'Cerrada',
} as const

export const taskStatusEn = {
  active: 'Active',
  closed: 'Closed',
} as const

export const institutionStatusEs = {
  draft: 'Borrador',
  active: 'Activa',
  inactive: 'Inactiva',
} as const

export const institutionStatusEn = {
  draft: 'Draft',
  active: 'Active',
  inactive: 'Inactive',
} as const

export const cryptoWalletsEs = {
  enabled: 'Habilitado',
  disabled: 'Deshabilitado',
} as const

export const cryptoWalletsEn = {
  enabled: 'Enabled',
  disabled: 'Disabled',
} as const

export const redemptionStatusEs = {
  pending: 'Pendiente',
  approved: 'Aprobada',
  rejected: 'Rechazado',
  fulfilled: 'Entregada',
  cancelled: 'Cancelada',
  completed: 'Completado',
  failed: 'Fallido',
} as const

export const redemptionStatusEn = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  fulfilled: 'Fulfilled',
  cancelled: 'Cancelled',
  completed: 'Completed',
  failed: 'Failed',
} as const

export const gradeCategoryEs = {
  improving: 'Mejorando',
  maintaining: 'Mantiene',
  declining: 'Bajando',
  insufficient: 'Datos insuficientes',
  insufficient_data: 'Datos insuficientes',
  none: 'Sin tendencia',
} as const

export const gradeCategoryEn = {
  improving: 'Improving',
  maintaining: 'Maintaining',
  declining: 'Declining',
  insufficient: 'Insufficient data',
  insufficient_data: 'Insufficient data',
  none: 'No trend',
} as const
