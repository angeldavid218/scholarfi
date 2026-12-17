import { useCallback, useEffect, useState } from 'react'
import { api, ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { getGradeProgressCategoryLabel } from '../../i18n'
import { useLocale, useT } from '../../i18n/LocaleContext'
import { AlertBanner } from '../ui/AlertBanner'
import { EmptyState, KpiStrip, SectionCard } from '../ui/executive'
import { PageSpinner } from '../ui/PageSpinner'

export interface GradeProgressRow {
  studentId: number
  displayName: string
  category: string
  gradedCount: number
  earlyAvg: number | null
  lateAvg: number | null
  delta: number | null
  analyzedAt: string | null
  diplomaStatus: string | null
  diplomaId: number | null
}

export interface GradeProgressSummary {
  total: number
  improving: number
  maintaining: number
  insufficientData: number
  none: number
  avgDelta: number | null
}

type GradeProgressResponse = {
  summary?: GradeProgressSummary
  students: GradeProgressRow[]
}

function formatAvg(value: number | null, emDash: string): string {
  if (value === null || value === undefined) return emDash
  return `${value.toFixed(1)}%`
}

function formatDelta(value: number | null, emDash: string): string {
  if (value === null || value === undefined) return emDash
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}`
}

/**
 * Grade-progress KPIs + student table (scoped by API role: teacher groups or institution).
 */
export function GradeProgressTable() {
  const { token } = useAuth()
  const t = useT()
  const { locale } = useLocale()
  const [rows, setRows] = useState<GradeProgressRow[]>([])
  const [summary, setSummary] = useState<GradeProgressSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const emDash = t('gradeProgress.emDash')

  const diplomaLabel = (status: string | null): string => {
    if (!status) return emDash
    if (status === 'confirmed') return t('shared.diplomaIssued')
    if (status === 'pending' || status === 'processing') return t('shared.diplomaQueued')
    if (status === 'failed') return t('shared.diplomaFailed')
    return status
  }

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const data = await api.get<GradeProgressResponse>('/grade-progress', { token })
      const students = data.students ?? []
      setRows(students)
      setSummary(
        data.summary ?? {
          total: students.length,
          improving: students.filter((s) => s.category === 'improving').length,
          maintaining: students.filter((s) => s.category === 'maintaining').length,
          insufficientData: students.filter((s) => s.category === 'insufficient_data').length,
          none: students.filter((s) => s.category === 'none').length,
          avgDelta: null,
        }
      )
    } catch (e) {
      setRows([])
      setSummary(null)
      setError(e instanceof ApiError ? getApiErrorMessage(e.body) : t('gradeProgress.errLoad'))
    } finally {
      setLoading(false)
    }
  }, [token, t])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  if (loading) return <PageSpinner />

  return (
    <div className="space-y-4">
      {summary ? (
        <KpiStrip
          items={[
            { label: t('gradeProgress.kpiImproving'), value: summary.improving },
            { label: t('gradeProgress.kpiMaintaining'), value: summary.maintaining },
            { label: t('gradeProgress.kpiInsufficientData'), value: summary.insufficientData },
            {
              label: t('gradeProgress.kpiAvgDelta'),
              value: formatDelta(summary.avgDelta, emDash),
              hint: t('gradeProgress.kpiAvgDeltaHint'),
            },
            { label: t('gradeProgress.kpiTotal'), value: summary.total },
          ]}
        />
      ) : null}

      <SectionCard
        title={t('gradeProgress.cardTitle')}
        subtitle={t('gradeProgress.cardSubtitle')}
      >
        {error ? <AlertBanner tone="error">{error}</AlertBanner> : null}
        {rows.length === 0 ? (
          <EmptyState title={t('gradeProgress.emptyTitle')} />
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>{t('gradeProgress.colStudent')}</th>
                  <th>{t('gradeProgress.colCategory')}</th>
                  <th className="text-right">{t('gradeProgress.colGrades')}</th>
                  <th className="text-right">{t('gradeProgress.colEarly')}</th>
                  <th className="text-right">{t('gradeProgress.colRecent')}</th>
                  <th className="text-right">{t('gradeProgress.colDelta')}</th>
                  <th>{t('gradeProgress.colNftProgress')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.studentId}>
                    <td className="font-medium">{row.displayName}</td>
                    <td>
                      <span
                        className={[
                          'badge badge-sm',
                          row.category === 'improving'
                            ? 'badge-success'
                            : row.category === 'maintaining'
                              ? 'badge-info'
                              : 'badge-ghost',
                        ].join(' ')}
                      >
                        {getGradeProgressCategoryLabel(row.category, locale)}
                      </span>
                    </td>
                    <td className="text-right tabular-nums">{row.gradedCount}</td>
                    <td className="text-right tabular-nums">{formatAvg(row.earlyAvg, emDash)}</td>
                    <td className="text-right tabular-nums">{formatAvg(row.lateAvg, emDash)}</td>
                    <td className="text-right tabular-nums">{formatDelta(row.delta, emDash)}</td>
                    <td>{diplomaLabel(row.diplomaStatus)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  )
}
