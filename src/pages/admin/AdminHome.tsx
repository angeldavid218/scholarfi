import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { api, ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { AdminRosterTable, type RosterRow } from '../../components/admin/AdminRosterTable'
import { AdminAssignRoleForm, AdminCreateUserForm } from '../../components/admin/AdminUserForms'
import { AlertBanner } from '../../components/ui/AlertBanner'
import { ExecutiveHero, KpiStrip } from '../../components/ui/executive'
import { PageSpinner } from '../../components/ui/PageSpinner'
import { usePagination } from '../../hooks/usePagination'
import { formatCreditsWithUnit, formatId } from '../../i18n/format'
import { useT } from '../../i18n/LocaleContext'
import type { PaginatedMeta, PaginatedPayload } from '../../types'

interface HistorySummary {
  transactionCount: number
  creditsTotal: number
  creditPool?: {
    institutionId: number
    allocatedCredits: number
    utilizedCredits: number
    remainingCredits: number
  } | null
}

export const AdminHome = () => {
  const { token } = useAuth()
  const t = useT()
  const [summary, setSummary] = useState<HistorySummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [roster, setRoster] = useState<RosterRow[]>([])
  const [rosterMeta, setRosterMeta] = useState<PaginatedMeta | null>(null)
  const { page, perPage, setPage, onPageChange, onPerPageChange } = usePagination()
  const [tableBusy, setTableBusy] = useState(false)
  const [refreshNonce, setRefreshNonce] = useState(0)
  const firstLoadDone = useRef(false)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'teacher' | 'student' | 'school_admin'>('student')
  const [assignUserId, setAssignUserId] = useState('')
  const [assignRole, setAssignRole] = useState<'teacher' | 'student' | 'school_admin'>('teacher')

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, setPage])

  useEffect(() => {
    firstLoadDone.current = false
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRefreshNonce(0)
  }, [token])

  useEffect(() => {
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false)
      setSummary(null)
      setRoster([])
      setRosterMeta(null)
      return
    }
    let cancelled = false
    const run = async () => {
      const showFullSpinner = !firstLoadDone.current
      if (showFullSpinner) setLoading(true)
      else setTableBusy(true)
      setError(null)
      try {
        const params = new URLSearchParams({
          page: String(page),
          perPage: String(perPage),
        })
        if (debouncedSearch) params.set('search', debouncedSearch)
        const [s, r] = await Promise.all([
          api.get<HistorySummary>('/rewards/history/summary', { token }),
          api.get<PaginatedPayload<RosterRow>>(`/institutions/users?${params}`, { token }),
        ])
        if (cancelled) return
        setSummary(s)
        setRoster(r.items)
        setRosterMeta(r.meta)
        firstLoadDone.current = true
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof ApiError ? getApiErrorMessage(e.body) : t('common.loadError'))
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
          setTableBusy(false)
        }
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [token, page, perPage, debouncedSearch, refreshNonce, t])

  const bumpRoster = useCallback(() => setRefreshNonce((n) => n + 1), [])

  const provisionUser = async (e: FormEvent) => {
    e.preventDefault()
    if (!token) return
    setMsg(null)
    try {
      await api.post('/institutions/users', {
        json: { fullName: fullName.trim(), email: email.trim(), password, role },
        token,
      })
      setMsg(t('admin.home.userCreated'))
      setFullName('')
      setEmail('')
      setPassword('')
      bumpRoster()
    } catch (err) {
      setMsg(err instanceof ApiError ? getApiErrorMessage(err.body) : t('common.error'))
    }
  }

  const assignRoleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!token) return
    setMsg(null)
    const uid = Number(assignUserId)
    if (!Number.isInteger(uid) || uid <= 0) {
      setMsg(t('admin.home.invalidUserId'))
      return
    }
    try {
      await api.patch(`/institutions/users/${uid}/role`, { json: { role: assignRole }, token })
      setMsg(t('admin.home.roleUpdated', { id: uid }))
      bumpRoster()
    } catch (err) {
      setMsg(err instanceof ApiError ? getApiErrorMessage(err.body) : t('common.error'))
    }
  }

  if (loading) return <PageSpinner />

  const txCount = summary?.transactionCount ?? 0
  const creditsTotal = summary?.creditsTotal ?? 0
  const poolRemaining = summary?.creditPool?.remainingCredits ?? 0
  const poolAllocated = summary?.creditPool?.allocatedCredits ?? 0

  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('admin.panelEyebrow')}
        title={t('admin.home.title')}
        subtitle={t('admin.home.subtitle')}
      />
      <KpiStrip
        items={[
          {
            label: t('admin.home.kpiBudgetAvailable'),
            value: formatCreditsWithUnit(poolRemaining),
            hint: t('admin.home.kpiBudgetHint', { allocated: formatCreditsWithUnit(poolAllocated) }),
          },
          {
            label: t('admin.home.kpiApprovalQueue'),
            value: t('admin.home.kpiApprovalQueueValue'),
            hint: t('admin.home.kpiApprovalQueueHint'),
          },
          {
            label: t('admin.home.kpiMovements'),
            value: formatId(txCount),
            hint: t('admin.home.kpiMovementsHint'),
          },
          {
            label: t('admin.home.kpiCreditsAccumulated'),
            value: formatCreditsWithUnit(creditsTotal),
            hint: t('admin.home.kpiCreditsHint'),
          },
        ]}
      />
      {error ? <AlertBanner tone="error">{error}</AlertBanner> : null}
      {msg ? <AlertBanner tone="info">{msg}</AlertBanner> : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <AdminCreateUserForm
          fullName={fullName}
          email={email}
          password={password}
          role={role}
          onFullNameChange={setFullName}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onRoleChange={setRole}
          onSubmit={(e) => void provisionUser(e)}
        />
        <AdminAssignRoleForm
          userId={assignUserId}
          role={assignRole}
          onUserIdChange={setAssignUserId}
          onRoleChange={setAssignRole}
          onSubmit={(e) => void assignRoleSubmit(e)}
        />
      </div>
      <AdminRosterTable
        roster={roster}
        rosterMeta={rosterMeta}
        page={page}
        perPage={perPage}
        searchInput={searchInput}
        debouncedSearch={debouncedSearch}
        tableBusy={tableBusy}
        onSearchChange={setSearchInput}
        onPageChange={onPageChange}
        onPerPageChange={onPerPageChange}
      />
    </div>
  )
}