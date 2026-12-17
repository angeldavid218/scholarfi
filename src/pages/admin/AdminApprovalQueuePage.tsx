import { useState, type FormEvent } from 'react'
import { HiCheck, HiClipboardDocumentCheck, HiXMark } from 'react-icons/hi2'
import { api, ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { RejectReasonModal } from '../../components/submissions/RejectReasonModal'
import { SubmissionEvidenceCell } from '../../components/submissions/SubmissionEvidenceCell'
import { AlertBanner } from '../../components/ui/AlertBanner'
import { EmptyState, ExecutiveHero, KpiStrip, SectionCard } from '../../components/ui/executive'
import { PageSpinner } from '../../components/ui/PageSpinner'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { submissionStatusTone } from '../../components/ui/statusTones'
import { TablePagination } from '../../components/ui/TablePagination'
import { TableShell } from '../../components/ui/TableShell'
import { usePagination } from '../../hooks/usePagination'
import { useTokenResource } from '../../hooks/useTokenResource'
import { resolveSubmissionStatusLabel } from '../../i18n'
import { formatId } from '../../i18n/format'
import { useLocale, useT } from '../../i18n/LocaleContext'
import { formatRelativeDate } from '../../utils/dates'
import type { PaginatedMeta, PaginatedPayload } from '../../types'

interface QueueRow {
  id: number
  taskId: number
  taskTitle: string
  studentId: number
  studentName: string
  evidenceText: string | null
  evidenceUrl: string | null
  status: string
  statusLabelEs: string
  submittedAt: string
}

interface QueueData {
  items: QueueRow[]
  meta: PaginatedMeta | null
}

export const AdminApprovalQueuePage = () => {
  const { token } = useAuth()
  const t = useT()
  const { locale } = useLocale()
  const { page, perPage, onPageChange, onPerPageChange } = usePagination()
  const { data, loading, error, reload } = useTokenResource<QueueData>({
    load: async (authToken) => {
      const q = await api.get<PaginatedPayload<QueueRow>>(
        `/submissions/admin-queue?page=${page}&perPage=${perPage}`,
        { token: authToken }
      )
      return { items: Array.isArray(q?.items) ? q.items : [], meta: q?.meta ?? null }
    },
    deps: [page, perPage],
  })

  const queue = data?.items ?? []
  const queueMeta = data?.meta ?? null
  const [actionMsg, setActionMsg] = useState<string | null>(null)
  const [rejectId, setRejectId] = useState<number | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const approveSubmission = async (id: number) => {
    if (!token) return
    setActionMsg(null)
    try {
      await api.patch(`/submissions/${id}/admin-decision`, { json: { decision: 'approve' }, token })
      setActionMsg(t('admin.approvalQueue.approvedMsg', { id }))
      await reload(false)
    } catch (err) {
      setActionMsg(
        err instanceof ApiError ? getApiErrorMessage(err.body) : t('admin.approvalQueue.actionNotAllowed')
      )
    }
  }

  const submitReject = async (e: FormEvent) => {
    e.preventDefault()
    if (!token || rejectId === null) return
    setActionMsg(null)
    try {
      await api.patch(`/submissions/${rejectId}/admin-decision`, {
        json: { decision: 'reject', reason: rejectReason.trim() },
        token,
      })
      setActionMsg(t('admin.approvalQueue.rejectedMsg', { id: rejectId }))
      setRejectId(null)
      setRejectReason('')
      await reload(false)
    } catch (err) {
      setActionMsg(err instanceof ApiError ? getApiErrorMessage(err.body) : t('admin.approvalQueue.rejectFailed'))
    }
  }

  if (loading) return <PageSpinner />

  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('admin.panelEyebrow')}
        title={t('admin.approvalQueue.title')}
        subtitle={t('admin.approvalQueue.subtitle')}
      />
      <KpiStrip
        items={[
          {
            label: t('admin.approvalQueue.kpiPending'),
            value: formatId(queueMeta?.total ?? queue.length),
            hint: t('admin.approvalQueue.kpiPendingHint'),
          },
          { label: t('admin.approvalQueue.kpiSla'), value: '48h', hint: t('admin.approvalQueue.kpiSlaHint') },
        ]}
      />
      {error ? <AlertBanner tone="error">{error}</AlertBanner> : null}
      {actionMsg ? <AlertBanner tone="info">{actionMsg}</AlertBanner> : null}
      <SectionCard
        title={t('admin.approvalQueue.title')}
        subtitle={t('admin.approvalQueue.cardSubtitle')}
        titleIcon={<HiClipboardDocumentCheck aria-hidden />}
      >
        {(queueMeta?.total ?? 0) === 0 ? (
          <EmptyState
            title={t('admin.approvalQueue.emptyTitle')}
            detail={t('admin.approvalQueue.emptyDetail')}
          />
        ) : (
          <div className="space-y-3">
            <TableShell>
              <thead>
                <tr>
                  <th>{t('admin.table.id')}</th>
                  <th>{t('admin.table.task')}</th>
                  <th>{t('admin.table.student')}</th>
                  <th>{t('common.status')}</th>
                  <th>{t('admin.table.evidence')}</th>
                  <th>{t('admin.table.submitted')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {queue.map((s) => (
                  <tr key={s.id}>
                    <th>{formatId(s.id)}</th>
                    <td>{s.taskTitle}</td>
                    <td title={t('admin.roster.studentIdTitle', { id: formatId(s.studentId) })}>
                      {s.studentName?.trim() ? s.studentName : formatId(s.studentId)}
                    </td>
                    <td className="min-w-48 max-w-64">
                      <StatusBadge tone={submissionStatusTone(s.status)}>
                        {resolveSubmissionStatusLabel(s.status, s.statusLabelEs, locale)}
                      </StatusBadge>
                    </td>
                    <SubmissionEvidenceCell evidenceText={s.evidenceText} evidenceUrl={s.evidenceUrl} />
                    <td className="whitespace-nowrap text-sm text-base-content/70">
                      <span title={s.submittedAt}>{formatRelativeDate(new Date(s.submittedAt))}</span>
                    </td>
                    <td className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm w-full gap-1"
                        onClick={() => void approveSubmission(s.id)}
                      >
                        <HiCheck className="h-4 w-4" aria-hidden />
                        {t('admin.actions.approve')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-error btn-sm w-full gap-1"
                        onClick={() => setRejectId(s.id)}
                      >
                        <HiXMark className="h-4 w-4" aria-hidden />
                        {t('admin.actions.reject')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
            <TablePagination
              page={queueMeta?.currentPage ?? page}
              perPage={queueMeta?.perPage ?? perPage}
              total={queueMeta?.total ?? queue.length}
              onPageChange={onPageChange}
              onPerPageChange={onPerPageChange}
            />
          </div>
        )}
      </SectionCard>
      <RejectReasonModal
        open={rejectId !== null}
        title={
          rejectId !== null ? (
            <span className="text-error">
              {t('admin.approvalQueue.rejectModalTitle', { id: rejectId })}
            </span>
          ) : (
            ''
          )
        }
        reason={rejectReason}
        onReasonChange={setRejectReason}
        onClose={() => {
          setRejectId(null)
          setRejectReason('')
        }}
        onSubmit={(e) => void submitReject(e)}
        placeholder={t('admin.approvalQueue.rejectPlaceholder')}
      />
    </div>
  )
}
