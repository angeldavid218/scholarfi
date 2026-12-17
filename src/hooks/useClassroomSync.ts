import { useState } from 'react'
import { api, ApiError, getApiErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { getActiveLocale } from '../i18n/activeLocale'
import { t } from '../i18n'
import type { Locale } from '../i18n/locale'

export interface ClassroomSyncResult {
  rewarded: number
  skippedLowGrade: number
  skippedNoGrade: number
  skippedAlreadyRewarded: number
  skippedBudgetExhausted: number
  budgetRemaining: number
}

interface ClassroomSyncEnqueue {
  runId: number
  taskId: number
  status: string
  deduped?: boolean
}

interface ClassroomSyncAllEnqueue {
  tasks: number
  runs: ClassroomSyncEnqueue[]
}

interface ClassroomSyncRun {
  runId: number
  taskId: number
  status: 'queued' | 'running' | 'completed' | 'failed' | string
  result: ClassroomSyncResult | null
  errorMessage: string | null
}

interface ClassroomStudentSyncSummary {
  courses: number
  created: number
  activated: number
  linked: number
  skipped: number
  errors: Array<{ email: string | null; message: string }>
}

const SYNC_POLL_MS = 1000
const SYNC_POLL_TIMEOUT_MS = 180_000

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

const summarizeSyncResult = (result: ClassroomSyncResult, locale: Locale): string =>
  t(
    'teacher.classroomSync.syncSummary',
    {
      rewarded: result.rewarded,
      skipped:
        result.skippedLowGrade +
        result.skippedNoGrade +
        result.skippedAlreadyRewarded +
        result.skippedBudgetExhausted,
      budgetRemaining: result.budgetRemaining,
    },
    locale
  )

interface UseClassroomSyncOptions {
  onSynced: (options?: { silent?: boolean }) => Promise<void>
}

export const useClassroomSync = ({ onSynced }: UseClassroomSyncOptions) => {
  const { token } = useAuth()
  const [actionMsg, setActionMsg] = useState<string | null>(null)
  const [actionMsgTone, setActionMsgTone] = useState<'info' | 'success' | 'error'>('info')
  const [syncingTaskId, setSyncingTaskId] = useState<number | null>(null)
  const [syncingAll, setSyncingAll] = useState(false)
  const [syncingStudents, setSyncingStudents] = useState(false)

  const busy = syncingTaskId != null || syncingAll || syncingStudents

  const pollClassroomSyncRun = async (runId: number): Promise<ClassroomSyncRun> => {
    const locale = getActiveLocale()
    if (!token) throw new Error(t('teacher.classroomSync.errNotAuthenticated', undefined, locale))
    const started = Date.now()
    while (Date.now() - started < SYNC_POLL_TIMEOUT_MS) {
      const run = await api.get<ClassroomSyncRun>(`/classroom-sync-runs/${runId}`, { token })
      if (run.status === 'completed' || run.status === 'failed') return run
      await sleep(SYNC_POLL_MS)
    }
    throw new Error(t('teacher.classroomSync.errPollTimeout', undefined, locale))
  }

  const postClassroomSync = async (id: number): Promise<ClassroomSyncResult> => {
    const locale = getActiveLocale()
    if (!token) throw new Error(t('teacher.classroomSync.errNotAuthenticated', undefined, locale))
    const enqueued = await api.post<ClassroomSyncEnqueue>(`/tasks/${id}/sync-classroom`, {
      json: {},
      token,
    })
    const run = await pollClassroomSyncRun(enqueued.runId)
    if (run.status === 'failed') {
      throw new Error(run.errorMessage || t('teacher.classroomSync.errSyncClassroom', undefined, locale))
    }
    if (!run.result) throw new Error(t('teacher.classroomSync.errSyncNoResult', undefined, locale))
    return run.result
  }

  const syncClassroomTask = async (id: number) => {
    const locale = getActiveLocale()
    if (!token || busy) return
    setSyncingTaskId(id)
    setActionMsg(null)
    setActionMsgTone('info')
    try {
      const result = await postClassroomSync(id)
      setActionMsgTone(result.rewarded > 0 ? 'success' : 'info')
      setActionMsg(
        t(
          'teacher.classroomSync.syncCompleted',
          { summary: summarizeSyncResult(result, locale) },
          locale
        )
      )
      await onSynced({ silent: true })
    } catch (err) {
      setActionMsgTone('error')
      setActionMsg(
        err instanceof ApiError
          ? getApiErrorMessage(err.body)
          : err instanceof Error
            ? err.message
            : t('teacher.classroomSync.errSyncClassroom', undefined, locale)
      )
    } finally {
      setSyncingTaskId(null)
    }
  }

  const syncAllClassroomTasks = async () => {
    const locale = getActiveLocale()
    if (!token || busy) return
    setSyncingAll(true)
    setActionMsg(null)
    setActionMsgTone('info')
    try {
      const enqueued = await api.post<ClassroomSyncAllEnqueue>(
        '/integrations/google-classroom/sync-all',
        { json: {}, token }
      )
      if (enqueued.tasks === 0) {
        setActionMsgTone('info')
        setActionMsg(t('teacher.classroomSync.noActiveTasks', undefined, locale))
        return
      }
      if (enqueued.runs.length === 0) {
        setActionMsgTone('error')
        setActionMsg(t('teacher.classroomSync.syncAllFailed', undefined, locale))
        return
      }

      const polls = await Promise.all(
        enqueued.runs.map(async (job) => {
          try {
            return await pollClassroomSyncRun(job.runId)
          } catch {
            return { status: 'pending' as const }
          }
        })
      )

      let rewardedTotal = 0
      let skippedTotal = 0
      let lastBudgetRemaining: number | null = null
      let failed = enqueued.tasks - enqueued.runs.length
      let pending = 0

      for (const run of polls) {
        if (run.status === 'pending') {
          pending += 1
          continue
        }
        if (run.status !== 'completed' || !('result' in run) || !run.result) {
          failed += 1
          continue
        }
        rewardedTotal += run.result.rewarded
        skippedTotal +=
          run.result.skippedLowGrade +
          run.result.skippedNoGrade +
          run.result.skippedAlreadyRewarded +
          run.result.skippedBudgetExhausted
        lastBudgetRemaining = run.result.budgetRemaining
      }

      const total = enqueued.tasks
      const ok = total - failed - pending
      const budgetPart =
        lastBudgetRemaining != null
          ? t('teacher.classroomSync.budgetRemaining', { amount: lastBudgetRemaining }, locale)
          : ''
      const pendingPart =
        pending > 0 ? t('teacher.classroomSync.pendingBackground', { pending }, locale) : ''

      if (failed === total) {
        setActionMsgTone('error')
        setActionMsg(t('teacher.classroomSync.syncAllFailed', undefined, locale))
      } else {
        setActionMsgTone(rewardedTotal > 0 ? 'success' : failed > 0 ? 'error' : 'info')
        setActionMsg(
          t(
            'teacher.classroomSync.syncBulk',
            {
              ok,
              total,
              rewarded: rewardedTotal,
              skipped: skippedTotal,
              budgetPart,
              pendingPart,
            },
            locale
          )
        )
      }
      await onSynced({ silent: true })
    } catch (err) {
      setActionMsgTone('error')
      setActionMsg(
        err instanceof ApiError
          ? getApiErrorMessage(err.body)
          : err instanceof Error
            ? err.message
            : t('teacher.classroomSync.errSyncClassroom', undefined, locale)
      )
    } finally {
      setSyncingAll(false)
    }
  }

  const syncClassroomStudents = async () => {
    const locale = getActiveLocale()
    if (!token || busy) return
    setSyncingStudents(true)
    setActionMsg(null)
    setActionMsgTone('info')
    try {
      const summary = await api.post<ClassroomStudentSyncSummary>(
        '/integrations/google-classroom/sync-students',
        { json: {}, token }
      )
      const createdPart =
        summary.created > 0
          ? t('teacher.classroomSync.studentsCreated', { count: summary.created }, locale)
          : null
      const activatedPart =
        summary.activated > 0
          ? t('teacher.classroomSync.studentsActivated', { count: summary.activated }, locale)
          : null
      const linkedPart = t('teacher.classroomSync.studentsLinked', { count: summary.linked }, locale)
      const parts = [createdPart, activatedPart, linkedPart].filter(Boolean).join(', ')
      const skippedPart =
        summary.skipped > 0
          ? t('teacher.classroomSync.studentsSkipped', { skipped: summary.skipped }, locale)
          : ''
      setActionMsgTone(summary.created + summary.activated > 0 ? 'success' : 'info')
      setActionMsg(
        t(
          'teacher.classroomSync.studentsSynced',
          { courses: summary.courses, parts, skippedPart },
          locale
        )
      )
    } catch (err) {
      setActionMsgTone('error')
      setActionMsg(
        err instanceof ApiError
          ? getApiErrorMessage(err.body)
          : t('teacher.classroomSync.errSyncStudents', undefined, locale)
      )
    } finally {
      setSyncingStudents(false)
    }
  }

  return {
    actionMsg,
    actionMsgTone,
    setActionMsg,
    setActionMsgTone,
    syncingTaskId,
    syncingAll,
    syncingStudents,
    busy,
    syncClassroomTask,
    syncAllClassroomTasks,
    syncClassroomStudents,
  }
}