import { useCallback, useEffect, useState } from 'react'
import { HiBuildingOffice2, HiClipboardDocumentList, HiArrowPath } from 'react-icons/hi2'
import { api, ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { AlertBanner } from '../../components/ui/AlertBanner'
import { ExecutiveHero, KpiStrip, SectionCard } from '../../components/ui/executive'
import { PageSpinner } from '../../components/ui/PageSpinner'
import { formatId } from '../../i18n/format'
import { useT } from '../../i18n/LocaleContext'

type DashboardSummary = {
  totalSchools: number
  totalTeachers: number
  totalStudents: number
  totalTasksRedeemed: number
  completedTasks: number
  validatedTasks: number
  pendingValidations: number
}

export function NgoHome() {
  const t = useT()
  const { token } = useAuth()
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadSummary = useCallback(async (showLoadingSpinner = false) => {
    if (!token) return
    if (showLoadingSpinner) {
      setLoading(true)
    }
    setError(null)
    try {
      const data = await api.get<DashboardSummary>('/dashboard/summary', { token })
      setSummary(data)
    } catch (err) {
      setError(err instanceof ApiError ? getApiErrorMessage(err.body) : t('ngo.home.loadError'))
    } finally {
      setLoading(false)
    }
  }, [token, t])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSummary()
  }, [loadSummary])

  if (loading) return <PageSpinner />

  if (error) {
    return (
      <div className="space-y-6">
        <ExecutiveHero
          eyebrow={t('ngo.home.eyebrow')}
          title={t('ngo.home.titleError')}
          subtitle={t('ngo.home.subtitle')}
        />
        <AlertBanner tone="error">{error}</AlertBanner>
        <button type="button" className="btn btn-primary" onClick={() => void loadSummary(true)}>
          {t('common.retry')}
        </button>
      </div>
    )
  }

  const ecosystemItems = summary
    ? [
        {
          label: t('ngo.home.kpiSchools'),
          value: formatId(summary.totalSchools),
          hint: t('ngo.home.kpiSchoolsHint'),
        },
        {
          label: t('ngo.home.kpiTeachers'),
          value: formatId(summary.totalTeachers),
          hint: t('ngo.home.kpiTeachersHint'),
        },
        {
          label: t('ngo.home.kpiStudents'),
          value: formatId(summary.totalStudents),
          hint: t('ngo.home.kpiStudentsHint'),
        },
      ]
    : []

  const taskActivityItems = summary
    ? [
        {
          label: t('ngo.home.kpiPending'),
          value: formatId(summary.pendingValidations),
          hint: t('ngo.home.kpiPendingHint'),
        },
        {
          label: t('ngo.home.kpiValidated'),
          value: formatId(summary.validatedTasks),
          hint: t('ngo.home.kpiValidatedHint'),
        },
        {
          label: t('ngo.home.kpiCompleted'),
          value: formatId(summary.completedTasks),
          hint: t('ngo.home.kpiCompletedHint'),
        },
        {
          label: t('ngo.home.kpiRedeemed'),
          value: formatId(summary.totalTasksRedeemed),
          hint: t('ngo.home.kpiRedeemedHint'),
        },
      ]
    : []

  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('ngo.home.eyebrow')}
        title={t('ngo.home.title')}
        subtitle={t('ngo.home.subtitle')}
        actions={
          <button
            type="button"
            className="btn btn-outline btn-primary btn-sm gap-1"
            onClick={() => void loadSummary(true)}
          >
            <HiArrowPath className="h-4 w-4" aria-hidden />
            {t('ngo.home.refresh')}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard
          title={t('ngo.home.ecosystemTitle')}
          subtitle={t('ngo.home.ecosystemSubtitle')}
          titleIcon={<HiBuildingOffice2 aria-hidden />}
        >
          <div className="mt-2">
            <KpiStrip items={ecosystemItems} />
          </div>
        </SectionCard>

        <SectionCard
          title={t('ngo.home.taskTitle')}
          subtitle={t('ngo.home.taskSubtitle')}
          titleIcon={<HiClipboardDocumentList aria-hidden />}
        >
          <div className="mt-2">
            <KpiStrip items={taskActivityItems} />
          </div>
        </SectionCard>
      </div>
    </div>
  )
}