import { getActiveLocale } from '../i18n/activeLocale'
import { t } from '../i18n'
import type { Locale } from '../i18n/locale'

export const DIPLOMA_ACHIEVEMENT_KEYS = [
  'excelencia_academica',
  'progreso_academico',
  'constancia_academica',
  'merito_academico',
  'participacion_destacada',
  'logro_extraordinario',
] as const

export type DiplomaAchievementTypeKey = (typeof DIPLOMA_ACHIEVEMENT_KEYS)[number]

const HINT_KEYS: Record<DiplomaAchievementTypeKey, string> = {
  excelencia_academica: 'diploma.hintExcelencia',
  progreso_academico: 'diploma.hintProgreso',
  constancia_academica: 'diploma.hintConstancia',
  merito_academico: 'diploma.hintMerito',
  participacion_destacada: 'diploma.hintParticipacion',
  logro_extraordinario: 'diploma.hintLogro',
}

/** Spanish labels kept for non-React callers; prefer achievementLabel(). */
export const DIPLOMA_ACHIEVEMENT_LABELS = {
  excelencia_academica: 'Excelencia Académica',
  progreso_academico: 'Progreso Académico',
  constancia_academica: 'Constancia Académica',
  merito_academico: 'Mérito Académico',
  participacion_destacada: 'Participación Destacada',
  logro_extraordinario: 'Logro Extraordinario',
} as const

export function getDiplomaCategoryHints(locale: Locale = getActiveLocale()) {
  return DIPLOMA_ACHIEVEMENT_KEYS.map((key) => ({
    key,
    description: t(HINT_KEYS[key], undefined, locale),
  }))
}

/** @deprecated Prefer getDiplomaCategoryHints(locale) */
export const DIPLOMA_CATEGORY_HINTS = getDiplomaCategoryHints('es')

export function achievementLabel(key: string, locale: Locale = getActiveLocale()): string {
  const known = DIPLOMA_ACHIEVEMENT_KEYS.includes(key as DiplomaAchievementTypeKey)
  if (!known) return t('diploma.fallback', undefined, locale)
  return t(`diploma.${key}`, undefined, locale)
}
