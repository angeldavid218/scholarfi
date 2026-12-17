import { HiChartBar } from 'react-icons/hi2'
import { GradeProgressTable } from '../../components/grade-progress/GradeProgressTable'
import { ExecutiveHero } from '../../components/ui/executive'
import { useT } from '../../i18n/LocaleContext'

/**
 * Teacher view of Classroom grade progress analytics.
 */
export function TeacherGradeProgressPage() {
  const t = useT()
  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('teacher.gradeProgress.eyebrow')}
        title={t('teacher.gradeProgress.title')}
        subtitle={t('teacher.gradeProgress.subtitle')}
        leadingIcon={<HiChartBar />}
      />
      <GradeProgressTable />
    </div>
  )
}
