import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { HiClipboardDocumentList, HiPaperAirplane } from 'react-icons/hi2'
import { api, ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { AlertBanner } from '../../components/ui/AlertBanner'
import { EmptyState, ExecutiveHero, KpiStrip, SectionCard } from '../../components/ui/executive'
import { FormField } from '../../components/ui/FormField'
import { LoadingButton } from '../../components/ui/LoadingButton'
import { PageSpinner } from '../../components/ui/PageSpinner'
import { TableShell } from '../../components/ui/TableShell'
import { useTokenResource } from '../../hooks/useTokenResource'
import { useT } from '../../i18n/LocaleContext'
import { formatCreditsWithUnit, formatId } from '../../i18n/format'

interface TaskRow {
  id: number
  title: string
  description: string
  rewardAmount: number
  dueAt: string | null
  status: string
}

export const StudentTasksPage = () => {
  const t = useT()
  const { token } = useAuth()
  const { data, loading, error, reload } = useTokenResource<TaskRow[]>({
    load: async (authToken) => {
      const tasks = await api.get<TaskRow[]>('/tasks/available', { token: authToken })
      return Array.isArray(tasks) ? tasks : []
    },
  })

  const tasks = data ?? []
  const [submitTaskId, setSubmitTaskId] = useState<number | null>(null)
  const [evidenceText, setEvidenceText] = useState('')
  const [evidenceUrl, setEvidenceUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitMsg, setSubmitMsg] = useState<string | null>(null)
  const [submitMsgTone, setSubmitMsgTone] = useState<'success' | 'error'>('success')
  const [lastCreatedId, setLastCreatedId] = useState<number | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!token || !submitTaskId) return
    setSubmitting(true)
    setSubmitMsg(null)
    try {
      const body: { taskId: number; evidenceText: string; evidenceUrl?: string } = {
        taskId: submitTaskId,
        evidenceText: evidenceText.trim(),
      }
      const url = evidenceUrl.trim()
      if (url) body.evidenceUrl = url
      const created = await api.post<{ id: number }>('/submissions', { json: body, token })
      setLastCreatedId(created.id)
      setSubmitMsgTone('success')
      setSubmitMsg(t('student.tasks.submitSuccess'))
      setEvidenceText('')
      setEvidenceUrl('')
      setSubmitTaskId(null)
      await reload(true)
    } catch (err) {
      setSubmitMsgTone('error')
      setSubmitMsg(err instanceof ApiError ? getApiErrorMessage(err.body) : t('student.tasks.submitFailed'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <PageSpinner />

  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('student.panelEyebrow')}
        title={t('student.tasks.title')}
        subtitle={t('student.tasks.subtitle')}
      />
      <KpiStrip
        items={[
          {
            label: t('student.tasks.kpiActive'),
            value: formatId(tasks.length),
            hint: t('student.tasks.kpiActiveHint'),
          },
        ]}
      />
      {error ? <AlertBanner tone="error">{error}</AlertBanner> : null}
      {lastCreatedId !== null ? (
        <AlertBanner tone="success" className="flex flex-wrap items-center justify-between gap-2">
          <span>
            {t('student.tasks.lastSubmission')}{' '}
            <Link className="link font-semibold" to={`/student/submissions/${lastCreatedId}`}>
              #{lastCreatedId}
            </Link>
          </span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setLastCreatedId(null)}>
            {t('common.close')}
          </button>
        </AlertBanner>
      ) : null}

      <SectionCard
        title={t('student.tasks.title')}
        subtitle={t('student.tasks.cardSubtitle')}
        titleIcon={<HiClipboardDocumentList aria-hidden />}
      >
        {tasks.length === 0 ? (
          <EmptyState title={t('student.tasks.emptyTitle')} detail={t('student.tasks.emptyDetail')} />
        ) : (
          <TableShell compact>
            <thead>
              <tr>
                <th>{t('student.table.id')}</th>
                <th>{t('student.table.title')}</th>
                <th>{t('student.table.credits')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <th>{formatId(task.id)}</th>
                  <td>{task.title}</td>
                  <td>{formatCreditsWithUnit(task.rewardAmount)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm gap-1"
                      onClick={() => {
                        setSubmitTaskId(task.id)
                        setSubmitMsg(null)
                      }}
                    >
                      <HiPaperAirplane className="h-4 w-4" aria-hidden />
                      {t('student.actions.sendEvidence')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}
      </SectionCard>

      {submitTaskId !== null ? (
        <section className="card border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body">
            <h2 className="card-title text-lg">{t('student.tasks.newSubmissionTitle', { taskId: submitTaskId })}</h2>
            <form className="mt-2 flex max-w-lg flex-col gap-4" onSubmit={(e) => void onSubmit(e)}>
              <FormField label={t('student.tasks.evidenceText')}>
                <textarea
                  value={evidenceText}
                  onChange={(e) => setEvidenceText(e.target.value)}
                  className="textarea textarea-bordered min-h-28 w-full"
                  required
                  minLength={2}
                />
              </FormField>
              <FormField label={t('student.tasks.evidenceUrlOptional')}>
                <input
                  type="url"
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  placeholder={t('student.tasks.evidenceUrlPlaceholder')}
                  className="input input-bordered w-full"
                />
              </FormField>
              {submitMsg ? (
                <AlertBanner tone={submitMsgTone}>
                  {submitMsg}
                </AlertBanner>
              ) : null}
              <div className="card-actions justify-end gap-2">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setSubmitTaskId(null)
                    setSubmitMsg(null)
                  }}
                >
                  {t('common.cancel')}
                </button>
                <LoadingButton
                  type="submit"
                  className="btn btn-primary"
                  loading={submitting}
                  loadingLabel={t('student.actions.sending')}
                >
                  {t('student.actions.send')}
                </LoadingButton>
              </div>
            </form>
          </div>
        </section>
      ) : null}
    </div>
  )
}
