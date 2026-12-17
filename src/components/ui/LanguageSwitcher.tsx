import { useLocale } from '../../i18n/LocaleContext'
import type { Locale } from '../../i18n/locale'

interface LanguageSwitcherProps {
  className?: string
  compact?: boolean
}

export const LanguageSwitcher = ({ className, compact = true }: LanguageSwitcherProps) => {
  const { locale, setLocale, t } = useLocale()

  const options: { value: Locale; label: string }[] = [
    { value: 'es', label: compact ? 'ES' : t('common.languageEs') },
    { value: 'en', label: compact ? 'EN' : t('common.languageEn') },
  ]

  return (
    <div
      className={`inline-flex items-center rounded-lg border border-base-300 bg-base-100 p-0.5 ${className ?? ''}`.trim()}
      role="group"
      aria-label={t('common.language')}
    >
      {options.map((option) => {
        const active = locale === option.value
        return (
          <button
            key={option.value}
            type="button"
            className={`btn btn-xs border-0 ${active ? 'btn-primary' : 'btn-ghost'}`}
            aria-pressed={active}
            onClick={() => setLocale(option.value)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
