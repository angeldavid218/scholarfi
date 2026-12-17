import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { HiBanknotes, HiUserGroup, HiUsers } from 'react-icons/hi2'
import { api, ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { EmptyState, ExecutiveHero, KpiStrip, SectionCard } from '../../components/ui/executive'
import { formatCreditsWithUnit, formatId } from '../../i18n/format'
import { intlLocaleFor, type Locale } from '../../i18n/locale'
import { useLocale, useT } from '../../i18n/LocaleContext'

type BudgetBreakdown = {
  institutionId: number
  allocatedCredits: number
  utilizedCredits: number
  delegatedCredits: number
  availableToAssign: number
  teacherCount: number
}

type TeacherPoolRow = {
  teacherId: number
  email: string
  fullName: string | null
  institutionId: number
  allocatedCredits: number
  utilizedCredits: number
  remainingCredits: number
  hasPool: boolean
  lastAllocationAt: string | null
}

type TeacherPoolsResponse = {
  breakdown: BudgetBreakdown
  teachers: TeacherPoolRow[]
}

function formatDate(value: string | null, locale: Locale): string {
  if (!value) return '—'
  return new Date(value).toLocaleString(intlLocaleFor(locale), {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

function teacherLabel(row: TeacherPoolRow): string {
  const name = row.fullName?.trim()
  if (name) return `${name} (${row.email})`
  return row.email
}

export function AdminTeacherBudgetPage() {
  const { token } = useAuth()
  const t = useT()
  const { locale } = useLocale()
  const [data, setData] = useState<TeacherPoolsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [equalAmount, setEqualAmount] = useState('')
  const [equalNotes, setEqualNotes] = useState('')

  const [manualTeacherId, setManualTeacherId] = useState('')
  const [manualAmount, setManualAmount] = useState('')
  const [manualNotes, setManualNotes] = useState('')

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const response = await api.get<TeacherPoolsResponse>('/institutions/teacher-credit-pools', {
        token,
      })
      setData(response)
    } catch (err) {
      setMsg(err instanceof ApiError ? getApiErrorMessage(err.body) : t('admin.teacherBudget.loadError'))
    } finally {
      setLoading(false)
    }
  }, [token, t])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  const breakdown = data?.breakdown ?? null
  const teachers = data?.teachers ?? []

  const equalPreview = useMemo(() => {
    const total = Number(equalAmount)
    const count = breakdown?.teacherCount ?? 0
    if (!Number.isFinite(total) || total <= 0 || count <= 0) return null
    const perTeacher = Math.floor(total / count)
    const remainder = total - perTeacher * count
    return { perTeacher, remainder, count }
  }, [equalAmount, breakdown?.teacherCount])

  async function submitEqualSplit(e: FormEvent) {
    e.preventDefault()
    if (!token) return
    setMsg(null)
    setBusy(true)
    try {
      const totalAmount = Number(equalAmount)
      const response = await api.post<TeacherPoolsResponse & {
        perTeacherAmount: number
        teachersAffected: number
        remainder: number
      }>('/institutions/teacher-credit-pools/allocate-equal', {
        token,
        json: {
          totalAmount,
          notes: equalNotes.trim() || undefined,
        },
      })
      setData({
        breakdown: response.breakdown,
        teachers: response.teachers,
      })
      setEqualAmount('')
      setEqualNotes('')
      setMsg(
        t('admin.teacherBudget.splitSuccess', {
          perTeacher: formatCreditsWithUnit(response.perTeacherAmount),
          count: response.teachersAffected,
        }) +
          (response.remainder > 0
            ? t('admin.teacherBudget.splitRemainderSuffix', {
                remainder: formatCreditsWithUnit(response.remainder),
              })
            : '.')
      )
    } catch (err) {
      setMsg(err instanceof ApiError ? getApiErrorMessage(err.body) : t('admin.teacherBudget.splitError'))
    } finally {
      setBusy(false)
    }
  }

  async function submitManualAssign(e: FormEvent) {
    e.preventDefault()
    if (!token || !manualTeacherId) return
    setMsg(null)
    setBusy(true)
    try {
      const response = await api.post<{ teacher: TeacherPoolRow; breakdown: BudgetBreakdown }>(
        `/institutions/teacher-credit-pools/${manualTeacherId}/allocate`,
        {
          token,
          json: {
            amount: Number(manualAmount),
            notes: manualNotes.trim() || undefined,
          },
        }
      )
      setData((prev) => {
        if (!prev) {
          return {
            breakdown: response.breakdown,
            teachers: [response.teacher],
          }
        }
        return {
          breakdown: response.breakdown,
          teachers: prev.teachers.map((row) =>
            row.teacherId === response.teacher.teacherId ? { ...row, ...response.teacher } : row
          ),
        }
      })
      setManualAmount('')
      setManualNotes('')
      setMsg(t('admin.teacherBudget.assignSuccess', { label: teacherLabel(response.teacher) }))
    } catch (err) {
      setMsg(err instanceof ApiError ? getApiErrorMessage(err.body) : t('admin.teacherBudget.assignError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <ExecutiveHero
        eyebrow={t('admin.adminSchoolEyebrow')}
        title={t('admin.teacherBudget.title')}
        subtitle={t('admin.teacherBudget.subtitle')}
        leadingIcon={<HiBanknotes aria-hidden />}
      />

      <KpiStrip
        items={[
          {
            label: t('admin.teacherBudget.kpiAvailable'),
            value: formatCreditsWithUnit(breakdown?.availableToAssign),
            hint: t('admin.teacherBudget.kpiAvailableHint'),
          },
          {
            label: t('admin.teacherBudget.kpiDelegated'),
            value: formatCreditsWithUnit(breakdown?.delegatedCredits),
            hint: t('admin.teacherBudget.kpiDelegatedHint'),
          },
          {
            label: t('admin.teacherBudget.kpiUtilized'),
            value: formatCreditsWithUnit(breakdown?.utilizedCredits),
            hint: t('admin.teacherBudget.kpiUtilizedHint'),
          },
          {
            label: t('admin.teacherBudget.kpiTeachers'),
            value: formatId(breakdown?.teacherCount),
            hint: t('admin.teacherBudget.kpiTeachersHint'),
          },
        ]}
      />

      {msg && (
        <div role="status" className="alert alert-info text-sm">
          {msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title={t('admin.teacherBudget.equalSplitTitle')}
          subtitle={t('admin.teacherBudget.equalSplitSubtitle')}
          titleIcon={<HiUsers aria-hidden />}
        >
          <form className="mt-2 grid gap-4" onSubmit={submitEqualSplit}>
            <label className="form-control w-full">
              <div className="label pt-0">
                <span className="label-text">{t('admin.teacherBudget.totalToSplit')}</span>
              </div>
              <input
                type="number"
                min={1}
                required
                className="input input-bordered w-full"
                value={equalAmount}
                onChange={(e) => setEqualAmount(e.target.value)}
              />
            </label>
            {equalPreview && (
              <p className="text-sm text-base-content/70">
                {t('admin.teacherBudget.equalPreview', {
                  perTeacher: formatCreditsWithUnit(equalPreview.perTeacher),
                  count: equalPreview.count,
                })}
                {equalPreview.remainder > 0
                  ? t('admin.teacherBudget.equalRemainder', {
                      remainder: formatCreditsWithUnit(equalPreview.remainder),
                    })
                  : '.'}
              </p>
            )}
            <label className="form-control w-full">
              <div className="label pt-0">
                <span className="label-text">{t('admin.teacherBudget.notesOptional')}</span>
              </div>
              <input
                className="input input-bordered w-full"
                value={equalNotes}
                onChange={(e) => setEqualNotes(e.target.value)}
              />
            </label>
            <button type="submit" className="btn btn-primary w-fit" disabled={busy || loading}>
              {t('admin.teacherBudget.equalSplitButton')}
            </button>
          </form>
        </SectionCard>

        <SectionCard
          title={t('admin.teacherBudget.manualTitle')}
          subtitle={t('admin.teacherBudget.manualSubtitle')}
          titleIcon={<HiUserGroup aria-hidden />}
        >
          <form className="mt-2 grid gap-4" onSubmit={submitManualAssign}>
            <label className="form-control w-full">
              <div className="label pt-0">
                <span className="label-text">{t('admin.table.teacher')}</span>
              </div>
              <select
                className="select select-bordered w-full"
                required
                value={manualTeacherId}
                onChange={(e) => setManualTeacherId(e.target.value)}
              >
                <option value="">{t('admin.teacherBudget.selectTeacher')}</option>
                {teachers.map((row) => (
                  <option key={row.teacherId} value={row.teacherId}>
                    {teacherLabel(row)}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-control w-full">
              <div className="label pt-0">
                <span className="label-text">{t('admin.teacherBudget.amount')}</span>
              </div>
              <input
                type="number"
                min={1}
                required
                className="input input-bordered w-full"
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
              />
            </label>
            <label className="form-control w-full">
              <div className="label pt-0">
                <span className="label-text">{t('admin.teacherBudget.notesOptional')}</span>
              </div>
              <input
                className="input input-bordered w-full"
                value={manualNotes}
                onChange={(e) => setManualNotes(e.target.value)}
              />
            </label>
            <button type="submit" className="btn btn-primary w-fit" disabled={busy || loading}>
              {t('admin.teacherBudget.assignButton')}
            </button>
          </form>
        </SectionCard>
      </div>

      <SectionCard
        title={t('admin.teacherBudget.perTeacherTitle')}
        subtitle={t('admin.teacherBudget.perTeacherSubtitle')}
        titleIcon={<HiBanknotes aria-hidden />}
      >
        {loading ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-spinner loading-md" />
          </div>
        ) : teachers.length === 0 ? (
          <EmptyState
            title={t('admin.teacherBudget.emptyTeachersTitle')}
            detail={t('admin.teacherBudget.emptyTeachersDetail')}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>{t('admin.table.teacher')}</th>
                  <th>{t('admin.table.allocated')}</th>
                  <th>{t('admin.table.utilized')}</th>
                  <th>{t('admin.table.available')}</th>
                  <th>{t('admin.table.lastAllocation')}</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((row) => (
                  <tr key={row.teacherId}>
                    <td>{teacherLabel(row)}</td>
                    <td>{formatCreditsWithUnit(row.allocatedCredits)}</td>
                    <td>{formatCreditsWithUnit(row.utilizedCredits)}</td>
                    <td>{formatCreditsWithUnit(row.remainingCredits)}</td>
                    <td>{formatDate(row.lastAllocationAt, locale)}</td>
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
