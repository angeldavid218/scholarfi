import { useEffect, useState } from 'react'
import { api, ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { TeacherTasksTable, type TeacherTaskRow } from '../../components/teacher/TeacherTasksTable'
import { AlertBanner } from '../../components/ui/AlertBanner'
import { ExecutiveHero, KpiStrip } from '../../components/ui/executive'
import { PageSpinner } from '../../components/ui/PageSpinner'
import { loadDemoConfig } from '../../demo/demoConfig'
import { useClassroomSync } from '../../hooks/useClassroomSync'
import { usePagination } from '../../hooks/usePagination'
import { useTokenResource } from '../../hooks/useTokenResource'
import { useT } from '../../i18n/LocaleContext'
import { formatCreditsWithUnit, formatId } from '../../i18n/format'
import type { PaginatedMeta, PaginatedPayload } from '../../types'

interface TeacherTaskSummary {
  total: number
  closed: number
}

interface TeacherCreditPool {
  teacherId: number
  allocatedCredits: number
  utilizedCredits: number
  remainingCredits: number
  hasPool: boolean
}

interface TeacherHomeData {
  summary: TeacherTaskSummary
  tasks: TeacherTaskRow[]
  tasksMeta: PaginatedMeta | null
  creditPool: TeacherCreditPool | null
}

export const TeacherHome = () => {
  const t = useT()
  const { token } = useAuth()
  const { page, perPage, onPageChange, onPerPageChange } = usePagination()
  const [classroomDemo, setClassroomDemo] = useState(false)

  const { data, loading, error, reload } = useTokenResource<TeacherHomeData>({
    load: async (authToken) => {
      const [s, t, pool] = await Promise.all([
        api.get<TeacherTaskSummary>('/tasks/summary', { token: authToken }),
        api.get<PaginatedPayload<TeacherTaskRow>>(`/tasks?page=${page}&perPage=${perPage}`, {
          token: authToken,
        }),
        api.get<TeacherCreditPool>('/teachers/credit-pool', { token: authToken }).catch(() => null),
      ])
      return {
        summary: s,
        tasks: Array.isArray(t?.items) ? t.items : [],
        tasksMeta: t?.meta ?? null,
        creditPool: pool,
      }
    },
    deps: [page, perPage],
  })

  const reloadSilent = async (options?: { silent?: boolean }) => {
    await reload(!options?.silent)
  }

  const sync = useClassroomSync({ onSynced: reloadSilent })

  useEffect(() => {
    let cancelled = false
    void loadDemoConfig().then((config) => {
      if (!cancelled) setClassroomDemo(config.enabled === true && config.classroomMock)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const closeTask = async (id: number) => {
    if (!token) return
    sync.setActionMsg(null)
    sync.setActionMsgTone('info')
    try {
      await api.patch(`/tasks/${id}/close`, { json: {}, token })
      sync.setActionMsgTone('success')
      sync.setActionMsg(t('teacher.home.taskClosed', { id }))
      await reload(true)
    } catch (err) {
      sync.setActionMsgTone('error')
      sync.setActionMsg(
        err instanceof ApiError ? getApiErrorMessage(err.body) : t('teacher.home.closeTaskFailed')
      )
    }
  }

  if (loading) return <PageSpinner />

  const totalTasks = data?.summary.total ?? 0
  const creditPool = data?.creditPool ?? null

  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('teacher.home.eyebrow')}
        title={t('teacher.home.title')}
        subtitle={t('teacher.home.subtitle')}
      />
      <KpiStrip
        items={[
          {
            label: t('teacher.home.kpiOwnTasks'),
            value: formatId(totalTasks),
            hint: t('teacher.home.kpiOwnTasksHint'),
          },
          ...(creditPool?.hasPool
            ? [
                {
                  label: t('teacher.home.kpiBudget'),
                  value: formatCreditsWithUnit(creditPool.remainingCredits),
                  hint: t('teacher.home.kpiBudgetHint'),
                },
              ]
            : []),
        ]}
      />

      {error ? <AlertBanner tone="error">{error}</AlertBanner> : null}
      {sync.syncingStudents ? (
        <AlertBanner tone="info">
          <span className="loading loading-spinner loading-sm" aria-hidden />
          {t('teacher.home.syncingStudents')}
        </AlertBanner>
      ) : null}
      {sync.actionMsg && !sync.syncingStudents ? (
        <AlertBanner tone={sync.actionMsgTone}>{sync.actionMsg}</AlertBanner>
      ) : null}

      <TeacherTasksTable
        tasks={data?.tasks ?? []}
        tasksMeta={data?.tasksMeta ?? null}
        page={page}
        perPage={perPage}
        classroomDemo={classroomDemo}
        busy={sync.syncingStudents}
        syncingStudents={sync.syncingStudents}
        onPageChange={onPageChange}
        onPerPageChange={onPerPageChange}
        onSyncStudents={() => void sync.syncClassroomStudents()}
        onCloseTask={(id) => void closeTask(id)}
      />
    </div>
  )
}
