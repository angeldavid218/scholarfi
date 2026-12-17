import { HiArrowTopRightOnSquare, HiQueueList } from 'react-icons/hi2'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { AlertBanner } from '../../components/ui/AlertBanner'
import { EmptyState, ExecutiveHero, KpiStrip, SectionCard } from '../../components/ui/executive'
import { PageSpinner } from '../../components/ui/PageSpinner'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { submissionStatusTone } from '../../components/ui/statusTones'
import { TableShell } from '../../components/ui/TableShell'
import { useTokenResource } from '../../hooks/useTokenResource'
import { resolveSubmissionStatusLabel } from '../../i18n'
import { formatId } from '../../i18n/format'
import { useLocale, useT } from '../../i18n/LocaleContext'
import { formatRelativeDate } from '../../utils/dates'

interface SubmissionRow {
  id: number
  taskId: number
  status: string
  statusLabelEs: string
  submittedAt: string
}

export const StudentSubmissionsPage = () => {
  const t = useT()
  const { locale } = useLocale()
  const { data, loading, error } = useTokenResource<SubmissionRow[]>({
    load: async (token) => {
      const s = await api.get<SubmissionRow[]>('/submissions', { token })
      return Array.isArray(s) ? s : []
    },
  })

  const submissions = data ?? []

  if (loading) return <PageSpinner />

  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('student.panelEyebrow')}
        title={t('student.submissions.title')}
        subtitle={t('student.submissions.subtitle')}
      />
      <KpiStrip
        items={[
          {
            label: t('student.submissions.kpiTotal'),
            value: formatId(submissions.length),
            hint: t('student.submissions.kpiTotalHint'),
          },
          {
            label: t('student.submissions.kpiInProgress'),
            value: formatId(submissions.filter((s) => s.status === 'pending' || s.status === 'validated').length),
            hint: t('student.submissions.kpiInProgressHint'),
          },
        ]}
      />
      {error ? <AlertBanner tone="error">{error}</AlertBanner> : null}
      <SectionCard
        title={t('student.submissions.title')}
        subtitle={t('student.submissions.cardSubtitle')}
        titleIcon={<HiQueueList aria-hidden />}
      >
        {submissions.length === 0 ? (
          <EmptyState
            title={t('student.submissions.emptyTitle')}
            detail={t('student.submissions.emptyDetail')}
          />
        ) : (
          <TableShell compact>
            <thead>
              <tr>
                <th>{t('student.table.id')}</th>
                <th>{t('student.table.task')}</th>
                <th>{t('student.table.status')}</th>
                <th>{t('student.table.submitted')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.id}>
                  <th>{formatId(submission.id)}</th>
                  <td>{formatId(submission.taskId)}</td>
                  <td>
                    <StatusBadge tone={submissionStatusTone(submission.status)}>
                      {resolveSubmissionStatusLabel(
                        submission.status,
                        submission.statusLabelEs,
                        locale
                      )}
                    </StatusBadge>
                  </td>
                  <td className="whitespace-nowrap text-xs text-base-content/70">
                    <span title={submission.submittedAt}>
                      {formatRelativeDate(new Date(submission.submittedAt))}
                    </span>
                  </td>
                  <td>
                    <Link
                      className="btn btn-outline btn-sm gap-1"
                      to={`/student/submissions/${submission.id}`}
                    >
                      <HiArrowTopRightOnSquare className="h-4 w-4" aria-hidden />
                      {t('student.actions.viewDetail')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}
      </SectionCard>
    </div>
  )
}
