import { useT } from '../../i18n/LocaleContext'
import { EmptyState } from '../ui/executive'

export type GoogleClassroomCourseWork = {
  id: string
  title: string
  description: string | null
  maxPoints: number | null
  state: string | null
  dueDate: string | null
  dueTime: string | null
}

type GoogleClassroomTaskListProps = {
  courseSelected: boolean
  loading?: boolean
  tasks: GoogleClassroomCourseWork[]
  selectedIds: string[]
  onSelectedIdsChange: (ids: string[]) => void
  hasNextPage?: boolean
  hasPrevPage?: boolean
  pageNumber?: number
  onNextPage?: () => void
  onPrevPage?: () => void
}

export function GoogleClassroomTaskList({
  courseSelected,
  loading = false,
  tasks,
  selectedIds,
  onSelectedIdsChange,
  hasNextPage = false,
  hasPrevPage = false,
  pageNumber = 1,
  onNextPage,
  onPrevPage,
}: GoogleClassroomTaskListProps) {
  const t = useT()
  const allSelected = tasks.length > 0 && tasks.every((task) => selectedIds.includes(task.id))
  const showPagination = (hasNextPage || hasPrevPage) && (onNextPage || onPrevPage)

  function toggleTask(taskId: string) {
    onSelectedIdsChange(
      selectedIds.includes(taskId)
        ? selectedIds.filter((id) => id !== taskId)
        : [...selectedIds, taskId]
    )
  }

  function toggleSelectAll() {
    if (allSelected) {
      onSelectedIdsChange(selectedIds.filter((id) => !tasks.some((task) => task.id === id)))
    } else {
      const newIds = [...selectedIds]
      for (const task of tasks) {
        if (!newIds.includes(task.id)) {
          newIds.push(task.id)
        }
      }
      onSelectedIdsChange(newIds)
    }
  }

  const selectedPart =
    selectedIds.length > 0
      ? t('teacher.classroomList.selectedPart', { count: selectedIds.length })
      : ''

  return (
    <div className="form-control w-full">
      <div className="label pt-0">
        <span className="label-text">{t('teacher.classroomList.label')}</span>
        {courseSelected && tasks.length > 0 ? (
          <span className="label-text-alt">
            {t('teacher.classroomList.selected', { selected: selectedIds.length, total: tasks.length })}
          </span>
        ) : null}
      </div>

      {!courseSelected ? (
        <p className="text-sm text-base-content/60">{t('teacher.classroomList.selectCourse')}</p>
      ) : loading ? (
        <div className="flex items-center gap-2 py-6 text-sm text-base-content/70">
          <span className="loading loading-sm loading-spinner text-primary" aria-hidden />
          {t('teacher.classroomList.loading')}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          title={t('teacher.classroomList.emptyTitle')}
          detail={t('teacher.classroomList.emptyDetail')}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-base-300">
          <div className="flex items-center justify-between gap-2 border-b border-base-300 bg-base-200/50 px-3 py-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="checkbox checkbox-sm checkbox-primary"
                checked={allSelected}
                onChange={toggleSelectAll}
                aria-label={t('teacher.classroomList.selectPageAria')}
              />
              {t('teacher.classroomList.selectPage')}
            </label>
          </div>
          <ul
            className="max-h-72 divide-y divide-base-300 overflow-y-auto"
            role="listbox"
            aria-multiselectable="true"
          >
            {tasks.map((task) => {
              const checked = selectedIds.includes(task.id)
              return (
                <li key={task.id}>
                  <label className="flex cursor-pointer items-start gap-3 px-3 py-3 hover:bg-base-200/40">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-sm checkbox-primary mt-0.5"
                      checked={checked}
                      onChange={() => toggleTask(task.id)}
                      aria-label={t('teacher.classroomList.selectTaskAria', { title: task.title })}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-base-content">
                        {task.title}
                        {task.maxPoints != null ? (
                          <span className="ml-1 font-normal text-base-content/60">
                            {t('teacher.classroomList.points', { points: task.maxPoints })}
                          </span>
                        ) : null}
                      </span>
                      {task.description ? (
                        <span className="mt-0.5 line-clamp-2 block text-xs text-base-content/60">
                          {task.description}
                        </span>
                      ) : null}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
          {showPagination ? (
            <nav
              className="flex items-center justify-between gap-2 border-t border-base-300 bg-base-200/50 px-3 py-2"
              aria-label={t('teacher.classroomList.paginationAria')}
            >
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={onPrevPage}
                disabled={!hasPrevPage || loading}
                aria-label={t('teacher.classroomList.prevAria')}
              >
                {t('teacher.classroomList.prev')}
              </button>
              <span className="text-xs text-base-content/60" role="status" aria-live="polite">
                {t('teacher.classroomList.pageStatus', {
                  selectedPart,
                  page: pageNumber,
                  lastPart: hasNextPage ? '' : t('teacher.classroomList.lastPage'),
                })}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={onNextPage}
                disabled={!hasNextPage || loading}
                aria-label={t('teacher.classroomList.nextAria')}
              >
                {t('teacher.classroomList.next')}
              </button>
            </nav>
          ) : null}
        </div>
      )}
    </div>
  )
}