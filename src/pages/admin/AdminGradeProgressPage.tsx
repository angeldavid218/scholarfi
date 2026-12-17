import { HiChartBar } from 'react-icons/hi2'
import { GradeProgressTable } from '../../components/grade-progress/GradeProgressTable'
import { ExecutiveHero } from '../../components/ui/executive'
import { useT } from '../../i18n/LocaleContext'

/**
 * School admin: institution-wide Classroom grade progress analytics.
 */
export function AdminGradeProgressPage() {
  const t = useT()
  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('admin.institutionalAnalyticsEyebrow')}
        title={t('admin.gradeProgress.title')}
        subtitle={t('admin.gradeProgress.subtitle')}
        leadingIcon={<HiChartBar />}
      />
      <GradeProgressTable />
    </div>
  )
}