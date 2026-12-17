import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { HiArrowPath, HiLink, HiXMark } from 'react-icons/hi2'
import { Link, useSearchParams } from 'react-router-dom'
import { api, ApiError, getApiErrorCode, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import {
  GoogleClassroomTaskList,
  type GoogleClassroomCourseWork,
} from '../../components/teacher/GoogleClassroomTaskList'
import { AlertBanner } from '../../components/ui/AlertBanner'
import { EmptyState, ExecutiveHero, SectionCard } from '../../components/ui/executive'
import { PageSpinner } from '../../components/ui/PageSpinner'
import { CREDIT_TOKEN_NAME } from '../../i18n'
import { useT } from '../../i18n/LocaleContext'

type IntegrationStatus = {
  connected: boolean
  provider: string
  mockMode?: boolean
  externalEmail: string | null
  connectedAt: string | null
  lastSyncAt: string | null
}

type ClassroomCourse = {
  id: string
  name: string
  section: string | null
  courseState: string | null
}

type ClassroomCourseWorkResponse = {
  items: GoogleClassroomCourseWork[]
  nextPageToken: string | null
}

export function TeacherIntegrationsPage() {
  const t = useT()
  const { token } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [status, setStatus] = useState<IntegrationStatus | null>(null)
  const [courses, setCourses] = useState<ClassroomCourse[]>([])
  const [courseWork, setCourseWork] = useState<GoogleClassroomCourseWork[]>([])
  const [selectedCourseId, setSelectedCourseId] = useState('')
  const [selectedCourseWorkIds, setSelectedCourseWorkIds] = useState<string[]>([])
  const [selectedCourseWorkMap, setSelectedCourseWorkMap] = useState<Map<string, GoogleClassroomCourseWork>>(new Map())
  const [loading, setLoading] = useState(true)
  const [loadingCourseWork, setLoadingCourseWork] = useState(false)
  const [importing, setImporting] = useState(false)
  const [actionMsg, setActionMsg] = useState<string | null>(null)
  const [actionMsgSuccess, setActionMsgSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [importMsg, setImportMsg] = useState<string | null>(null)
  const [importMsgSuccess, setImportMsgSuccess] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [nextPageToken, setNextPageToken] = useState<string | null>(null)
  const [pageTokenStack, setPageTokenStack] = useState<string[]>([])
  const currentRequestIdRef = useRef<string | null>(null)
  const [courseworkError, setCourseworkError] = useState<{
    message: string
    code: string | null
    canRetry: boolean
  } | null>(null)

  const PAGE_SIZE = 15

  const oauthConnected = searchParams.get('connected')
  const oauthError = searchParams.get('error')

  const selectedWorks = useMemo(
    () => Array.from(selectedCourseWorkMap.values()),
    [selectedCourseWorkMap]
  )

  const loadStatus = useCallback(async () => {
    if (!token) return
    setError(null)
    try {
      const data = await api.get<IntegrationStatus>('/integrations/google-classroom/status', { token })
      setStatus(data)
      if (data.connected) {
        const courseRows = await api.get<ClassroomCourse[]>('/integrations/google-classroom/courses', {
          token,
        })
        setCourses(Array.isArray(courseRows) ? courseRows : [])
      } else {
        setCourses([])
        setCourseWork([])
        setSelectedCourseWorkIds([])
        setSelectedCourseWorkMap(new Map())
      }
    } catch (e) {
      setError(e instanceof ApiError ? getApiErrorMessage(e.body) : t('teacher.integrations.loadError'))
    }
  }, [token, t])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    void loadStatus().finally(() => setLoading(false))
  }, [loadStatus])

  useEffect(() => {
    if (oauthConnected || oauthError) {
      const msg = oauthConnected
        ? t('teacher.integrations.connected')
        : t('teacher.integrations.connectFailed', { error: oauthError ?? '' })
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActionMsgSuccess(Boolean(oauthConnected))
      setActionMsg(msg)
      setSearchParams({}, { replace: true })
    }
  }, [oauthConnected, oauthError, setSearchParams, t])

  async function connectClassroom() {
    if (!token) return
    setActionMsg(null)
    setConnecting(true)
    try {
      const data = await api.post<{ authUrl: string | null; connected?: boolean; mockMode?: boolean }>(
        '/integrations/google-classroom/connect',
        {
          token,
        }
      )
      if (data.authUrl) {
        window.location.href = data.authUrl
        return
      }
      await loadStatus()
      setActionMsgSuccess(true)
      setActionMsg(
        data.mockMode
          ? t('teacher.integrations.demoConnected')
          : t('teacher.integrations.connected')
      )
    } catch (e) {
      setActionMsgSuccess(false)
      setActionMsg(
        e instanceof ApiError ? getApiErrorMessage(e.body) : t('teacher.integrations.connectStartFailed')
      )
    } finally {
      setConnecting(false)
    }
  }

  async function disconnectClassroom() {
    if (!token) return
    setActionMsg(null)
    try {
      await api.delete('/integrations/google-classroom/disconnect', { token })
      setSelectedCourseId('')
      setSelectedCourseWorkIds([])
      setSelectedCourseWorkMap(new Map())
      setCourseWork([])
      await loadStatus()
      setActionMsgSuccess(true)
      setActionMsg(t('teacher.integrations.disconnected'))
    } catch (e) {
      setActionMsgSuccess(false)
      setActionMsg(
        e instanceof ApiError ? getApiErrorMessage(e.body) : t('teacher.integrations.disconnectFailed')
      )
    }
  }

  async function onCourseChange(courseId: string) {
    setSelectedCourseId(courseId)
    setSelectedCourseWorkIds([])
    setSelectedCourseWorkMap(new Map())
    setCourseWork([])
    setImportMsg(null)
    setCourseworkError(null)
    setNextPageToken(null)
    setPageTokenStack([])
    if (!token || !courseId) return

    await loadCoursework(courseId, null)
  }

  async function loadCoursework(courseId: string, pageToken: string | null) {
    if (!token) return
    const requestId = `${courseId}-${pageToken ?? 'initial'}-${Date.now()}`
    currentRequestIdRef.current = requestId
    setLoadingCourseWork(true)
    setCourseworkError(null)
    try {
      const params = new URLSearchParams()
      params.set('pageSize', String(PAGE_SIZE))
      if (pageToken) params.set('pageToken', pageToken)
      
      const response = await api.get<ClassroomCourseWorkResponse | GoogleClassroomCourseWork[]>(
        `/integrations/google-classroom/courses/${encodeURIComponent(courseId)}/coursework?${params}`,
        { token }
      )
      
      if (currentRequestIdRef.current !== requestId) {
        return
      }
      
      if (Array.isArray(response)) {
        setCourseWork(response)
        setNextPageToken(null)
      } else {
        setCourseWork(Array.isArray(response.items) ? response.items : [])
        setNextPageToken(response.nextPageToken ?? null)
      }
    } catch (e) {
      if (currentRequestIdRef.current !== requestId) {
        return
      }
      
      if (e instanceof ApiError) {
        const errorCode = getApiErrorCode(e.body)
        const errorMessage = getApiErrorMessage(e.body)
        
        if (errorCode === 'GOOGLE_TOKEN_EXPIRED') {
          setCourseworkError({
            message: errorMessage,
            code: errorCode,
            canRetry: false,
          })
        } else if (errorCode === 'GOOGLE_CLASSROOM_QUOTA_EXCEEDED' || errorCode === 'GOOGLE_CLASSROOM_RATE_LIMITED') {
          setCourseworkError({
            message: errorMessage,
            code: errorCode,
            canRetry: true,
          })
        } else if (errorCode === 'INVALID_PAGE_TOKEN') {
          if (pageToken !== null) {
            setNextPageToken(null)
            setPageTokenStack([])
            await loadCoursework(courseId, null)
            return
          } else {
            setCourseworkError({
              message: errorMessage,
              code: errorCode,
              canRetry: true,
            })
          }
        } else {
          setCourseworkError({
            message: errorMessage,
            code: errorCode,
            canRetry: true,
          })
        }
      } else {
        setCourseworkError({
          message: t('teacher.integrations.courseworkLoadFailed'),
          code: null,
          canRetry: true,
        })
      }
      setCourseWork([])
      setNextPageToken(null)
    } finally {
      if (currentRequestIdRef.current === requestId) {
        setLoadingCourseWork(false)
      }
    }
  }

  function handleNextPage() {
    if (!nextPageToken || !selectedCourseId) return
    setPageTokenStack((prev) => [...prev, nextPageToken])
    void loadCoursework(selectedCourseId, nextPageToken)
  }

  function handlePrevPage() {
    if (pageTokenStack.length === 0 || !selectedCourseId) return
    const newStack = [...pageTokenStack]
    newStack.pop()
    setPageTokenStack(newStack)
    const prevToken = newStack[newStack.length - 1] ?? null
    void loadCoursework(selectedCourseId, prevToken)
  }

  async function runImport(form: HTMLFormElement) {
    if (!token || !selectedCourseId) return

    const course = courses.find((c) => c.id === selectedCourseId)
    if (!course) return

    const worksToImport = Array.from(selectedCourseWorkMap.values())
    if (worksToImport.length === 0) return

    setImportMsg(null)
    setImporting(true)

    const fd = new FormData(form)
    const rewardAmount = Number(String(fd.get('rewardAmount') ?? ''))
    const minGrade = Number(String(fd.get('minGrade') ?? ''))

    let imported = 0
    let skipped = 0
    const failures: string[] = []

    try {
      for (const work of worksToImport) {
        try {
          await api.post('/tasks/from-classroom', {
            token,
            json: {
              courseId: course.id,
              courseWorkId: work.id,
              courseName: course.name,
              section: course.section,
              title: work.title,
              description: work.description ?? work.title,
              rewardAmount,
              minGrade,
              maxPoints: work.maxPoints ?? undefined,
            },
          })
          imported += 1
        } catch (err) {
          const alreadyImported =
            err instanceof ApiError &&
            (err.status === 409 ||
              String(getApiErrorMessage(err.body)).toLowerCase().includes('already'))
          if (alreadyImported) {
            skipped += 1
          } else {
            failures.push(
              `${work.title}: ${
                err instanceof ApiError ? getApiErrorMessage(err.body) : t('common.unknownError')
              }`
            )
          }
        }
      }

      const parts: string[] = []
      if (imported > 0) {
        parts.push(
          imported === 1
            ? t('teacher.integrations.importOne')
            : t('teacher.integrations.importMany', { count: imported })
        )
      }
      if (skipped > 0) {
        parts.push(
          skipped === 1 ? t('teacher.integrations.skippedOne') : t('teacher.integrations.skippedMany', { count: skipped })
        )
      }
      if (failures.length > 0) {
        parts.push(
          failures.length === 1
            ? t('teacher.integrations.failureOne', { detail: failures[0] })
            : t('teacher.integrations.failureMany', { count: failures.length, detail: failures[0] })
        )
      }

      const hadSuccess = imported > 0 || skipped > 0
      setImportMsgSuccess(hadSuccess)
      setImportMsg(
        parts.length > 0
          ? `${parts.join('. ')}. ${t('teacher.integrations.importFooter')}`
          : t('teacher.integrations.importNone')
      )

      if (imported > 0 || skipped > 0) {
        setSelectedCourseWorkIds([])
        setSelectedCourseWorkMap(new Map())
      }
    } finally {
      setImporting(false)
    }
  }

  function onImportSelected(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    void runImport(e.currentTarget)
  }

  function handleSelectedIdsChange(ids: string[]) {
    setSelectedCourseWorkIds(ids)
    const newMap = new Map<string, GoogleClassroomCourseWork>()
    
    for (const id of ids) {
      if (selectedCourseWorkMap.has(id)) {
        newMap.set(id, selectedCourseWorkMap.get(id)!)
      } else {
        const work = courseWork.find(w => w.id === id)
        if (work) {
          newMap.set(id, work)
        }
      }
    }
    
    setSelectedCourseWorkMap(newMap)
  }

  if (loading) return <PageSpinner />

  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('teacher.integrations.eyebrow')}
        title={status?.mockMode ? t('teacher.integrations.titleDemo') : t('teacher.integrations.titleLive')}
        subtitle={
          status?.mockMode
            ? t('teacher.integrations.subtitleDemo')
            : t('teacher.integrations.subtitleLive')
        }
      />

      {error ? <AlertBanner tone="error">{error}</AlertBanner> : null}
      {actionMsg && (
        <div
          role="status"
          aria-live="polite"
          className={actionMsgSuccess ? 'alert alert-success text-sm' : 'alert alert-warning text-sm'}
        >
          {actionMsg}
        </div>
      )}

      {status?.mockMode ? (
        <div role="status" className="alert alert-info text-sm">
          {t('teacher.integrations.mockBanner')}
        </div>
      ) : null}

      <SectionCard
        title={t('teacher.integrations.connectionTitle')}
        subtitle={
          status?.mockMode
            ? t('teacher.integrations.connectionSubtitleDemo')
            : t('teacher.integrations.connectionSubtitleLive')
        }
        titleIcon={<HiLink aria-hidden />}
      >
        {status?.connected ? (
          <div className="space-y-3">
            <p className="text-sm text-base-content/80">
              {t('teacher.integrations.connectedAs')} <strong>{status.externalEmail}</strong>
              {status.lastSyncAt ? (
                <span className="block text-base-content/60">
                  {t('teacher.integrations.lastSync', {
                    at: new Date(status.lastSyncAt).toLocaleString(),
                  })}
                </span>
              ) : null}
            </p>
            <button type="button" className="btn btn-outline btn-sm gap-1" onClick={() => void disconnectClassroom()}>
              <HiXMark className="h-4 w-4" aria-hidden />
              {t('teacher.integrations.disconnect')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-base-content/70">
              {status?.mockMode
                ? t('teacher.integrations.connectHelpDemo')
                : t('teacher.integrations.connectHelpLive')}
            </p>
            <button
              type="button"
              className="btn btn-primary gap-1"
              disabled={connecting}
              onClick={() => void connectClassroom()}
            >
              {connecting ? (
                <span className="loading loading-sm loading-spinner" aria-hidden />
              ) : (
                <HiLink className="h-4 w-4" aria-hidden />
              )}
              {status?.mockMode ? t('teacher.integrations.connectDemo') : t('teacher.integrations.connectLive')}
            </button>
          </div>
        )}
      </SectionCard>

      {status?.connected ? (
        <SectionCard
          title={t('teacher.integrations.importTitle')}
          subtitle={t('teacher.integrations.importSubtitle')}
          titleIcon={<HiArrowPath aria-hidden />}
        >
          {courses.length === 0 ? (
            <EmptyState
              title={t('teacher.integrations.noCoursesTitle')}
              detail={t('teacher.integrations.noCoursesDetail')}
            />
          ) : (
            <form className="mt-2 grid max-w-2xl gap-4" onSubmit={onImportSelected}>
              <label className="form-control w-full">
                <div className="label pt-0">
                  <span className="label-text">{t('teacher.integrations.courseLabel')}</span>
                </div>
                <select
                  className="select select-bordered w-full"
                  value={selectedCourseId}
                  onChange={(e) => void onCourseChange(e.target.value)}
                  required
                >
                  <option value="">{t('teacher.integrations.selectCourse')}</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                      {course.section ? ` (${course.section})` : ''}
                    </option>
                  ))}
                </select>
              </label>

              <GoogleClassroomTaskList
                courseSelected={Boolean(selectedCourseId)}
                loading={loadingCourseWork}
                tasks={courseWork}
                selectedIds={selectedCourseWorkIds}
                onSelectedIdsChange={handleSelectedIdsChange}
                hasNextPage={nextPageToken != null}
                hasPrevPage={pageTokenStack.length > 0}
                pageNumber={pageTokenStack.length + 1}
                onNextPage={handleNextPage}
                onPrevPage={handlePrevPage}
              />

              {courseworkError ? (
                <div className="alert alert-warning text-sm">
                  <div className="flex-1">
                    <p>{courseworkError.message}</p>
                    {courseworkError.code === 'GOOGLE_TOKEN_EXPIRED' ? (
                      <p className="mt-1 text-xs">
                        {t('teacher.integrations.tokenExpiredHint')}
                      </p>
                    ) : null}
                  </div>
                  {courseworkError.canRetry ? (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => selectedCourseId && void loadCoursework(selectedCourseId, pageTokenStack[pageTokenStack.length - 1] ?? null)}
                    >
                      {t('common.retry')}
                    </button>
                  ) : null}
                </div>
              ) : null}

              {selectedWorks.length === 1 && selectedWorks[0]?.description ? (
                <p className="text-sm text-base-content/70">{selectedWorks[0].description}</p>
              ) : null}

              <label className="form-control w-full">
                <div className="label pt-0">
                  <span className="label-text">
                    {t('teacher.integrations.rewardLabel', { creditToken: CREDIT_TOKEN_NAME })}
                  </span>
                </div>
                <input
                  name="rewardAmount"
                  type="number"
                  min={0.01}
                  step="any"
                  defaultValue={10}
                  required
                  className="input input-bordered w-full"
                />
              </label>

              <label className="form-control w-full">
                <div className="label pt-0">
                  <span className="label-text">{t('teacher.integrations.minGradeLabel')}</span>
                </div>
                <input
                  name="minGrade"
                  type="number"
                  min={0}
                  step="any"
                  defaultValue={6}
                  required
                  className="input input-bordered w-full"
                />
                <div className="label">
                  <span className="label-text-alt">
                    {t('teacher.integrations.minGradeHint')}
                  </span>
                </div>
              </label>

              {importMsg && (
                <div
                  role="status"
                  aria-live="polite"
                  className={importMsgSuccess ? 'alert alert-success text-sm' : 'alert alert-error text-sm'}
                >
                  {importMsg}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={importing || selectedCourseWorkIds.length === 0}
                >
                  {importing ? (
                    <span className="loading loading-sm loading-spinner" aria-hidden />
                  ) : null}
                  {t('teacher.integrations.importSelected')}
                  {selectedCourseWorkIds.length > 0 ? ` (${selectedCourseWorkIds.length})` : ''}
                </button>
                <Link to="/teacher" className="btn btn-ghost">
                  {t('teacher.integrations.goToTasks')}
                </Link>
              </div>
            </form>
          )}
        </SectionCard>
      ) : null}
    </div>
  )
}
