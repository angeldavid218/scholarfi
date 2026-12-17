import { StudentOutstandingLeaderboard } from '../../components/student/StudentOutstandingLeaderboard'
import { useT } from '../../i18n/LocaleContext'

/**
 * Dedicated student ranking page (outstanding students within the school).
 */
export function StudentRankingPage() {
  const t = useT()
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="sf-eyebrow m-0">{t('student.schoolCompetitionEyebrow')}</p>
        <h1 className="m-0 text-xl font-semibold tracking-tight text-base-content md:text-2xl">
          {t('student.ranking.title')}
        </h1>
        <p className="max-w-prose text-sm text-base-content/70">{t('student.ranking.subtitle')}</p>
      </header>

      <StudentOutstandingLeaderboard limit={20} />
    </div>
  )
}