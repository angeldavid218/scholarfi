import { HiClipboardDocumentList, HiLockClosed, HiUserGroup } from 'react-icons/hi2'
import { Link } from 'react-router-dom'
import { getTaskStatusLabel } from '../../i18n'
import { formatId } from '../../i18n/format'
import { useLocale, useT } from '../../i18n/LocaleContext'
import { intlLocaleFor, type Locale } from '../../i18n/locale'
import type { PaginatedMeta } from '../../types'
import { EmptyState, SectionCard } from '../ui/executive'
import { LoadingButton } from '../ui/LoadingButton'
import { StatusBadge } from '../ui/StatusBadge'
import { taskStatusTone } from '../ui/statusTones'
import { TablePagination } from '../ui/TablePagination'
import { TableShell } from '../ui/TableShell'

export interface TeacherTaskRow {
  id: number
  title: string
  description: string
  rewardAmount: number
  dueAt: string | null
  status: string
  externalSource?: string
  syncMetadata?: {
    minGrade?: number
    maxPoints?: number | null
    lastSyncAt?: string | null
    lastSyncSummary?: {
      rewarded: number
      budgetRemaining: number
    } | null
  } | null
}

const formatTaskDueLine = (
  dueAt: string | null,
  locale: Locale,
  dueTemplate: (params: { date: string }) => string
): string | null => {
  if (!dueAt) return null
  const due = new Date(dueAt)
  if (Number.isNaN(due.getTime())) return null
  const formatted = new Intl.DateTimeFormat(intlLocaleFor(locale), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(due)
  return dueTemplate({ date: formatted })
}

interface TeacherTasksTableProps {
  tasks: TeacherTaskRow[]
  tasksMeta: PaginatedMeta | null
  page: number
  perPage: number
  classroomDemo: boolean
  busy: boolean
  syncingStudents: boolean
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: number) => void
  onSyncStudents: () => void
  onCloseTask: (id: number) => void
}

export const TeacherTasksTable = ({
  tasks,
  tasksMeta,
  page,
  perPage,
  classroomDemo,
  busy,
  syncingStudents,
  onPageChange,
  onPerPageChange,
  onSyncStudents,
  onCloseTask,
}: TeacherTasksTableProps) => {
  const t = useT()
  const { locale } = useLocale()

  return (
    <SectionCard
      title={t('teacher.tasksTable.title')}
      subtitle={t('teacher.tasksTable.subtitle')}
      titleIcon={<HiClipboardDocumentList aria-hidden />}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge badge-ghost badge-sm">
            {t('teacher.tasksTable.records', { count: formatId(tasksMeta?.total ?? tasks.length) })}
          </span>
          <Link to="/teacher/integraciones" className="btn btn-outline btn-sm">
            {t('teacher.tasksTable.importClassroom')}
          </Link>
          <LoadingButton
            className="btn btn-outline btn-sm gap-1"
            disabled={busy}
            loading={syncingStudents}
            loadingLabel={t('teacher.tasksTable.syncing')}
            onClick={onSyncStudents}
          >
            <HiUserGroup className="h-4 w-4" aria-hidden />
            {t('teacher.tasksTable.syncStudents')}
          </LoadingButton>
        </div>
      }
    >
      {(tasksMeta?.total ?? 0) === 0 ? (
        <EmptyState
          title={t('teacher.tasksTable.emptyTitle')}
          detail={
            classroomDemo
              ? t('teacher.tasksTable.emptyDetailDemo')
              : t('teacher.tasksTable.emptyDetail')
          }
        />
      ) : (
        <div className="space-y-3">
          <TableShell compact>
            <thead>
              <tr>
                <th>{t('teacher.tasksTable.colId')}</th>
                <th>{t('teacher.tasksTable.colTitle')}</th>
                <th>{t('teacher.tasksTable.colSource')}</th>
                <th>{t('teacher.tasksTable.colStatus')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => {
                const dueLine = formatTaskDueLine(task.dueAt, locale, (params) =>
                  t('teacher.tasksTable.dueLine', params)
                )
                return (
                  <tr key={task.id}>
                    <th>{formatId(task.id)}</th>
                    <td>
                      <div>{task.title}</div>
                      {dueLine ? <div className="text-xs text-base-content/60">{dueLine}</div> : null}
                    </td>
                    <td>
                      {task.externalSource === 'google_classroom' ? (
                        <StatusBadge tone="info">{t('teacher.tasksTable.sourceClassroom')}</StatusBadge>
                      ) : (
                        <StatusBadge tone="ghost">{t('teacher.tasksTable.sourceManual')}</StatusBadge>
                      )}
                    </td>
                    <td>
                      <StatusBadge tone={taskStatusTone(task.status)}>
                        {getTaskStatusLabel(task.status, locale)}
                      </StatusBadge>
                    </td>
                    <td className="flex flex-wrap gap-1">
                      {task.status === 'active' ? (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm gap-1"
                          disabled={busy}
                          onClick={() => onCloseTask(task.id)}
                        >
                          <HiLockClosed className="h-4 w-4" aria-hidden />
                          {t('teacher.tasksTable.close')}
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </TableShell>
          <TablePagination
            page={tasksMeta?.currentPage ?? page}
            perPage={tasksMeta?.perPage ?? perPage}
            total={tasksMeta?.total ?? tasks.length}
            onPageChange={onPageChange}
            onPerPageChange={onPerPageChange}
          />
        </div>
      )}
    </SectionCard>
  )
}
