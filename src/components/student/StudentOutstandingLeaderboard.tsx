import { useCallback, useEffect, useState } from 'react'
import { HiAcademicCap, HiTrophy } from 'react-icons/hi2'
import { api } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { formatCreditsWithUnit, formatId } from '../../i18n/format'
import { useT } from '../../i18n/LocaleContext'
import { EmptyState } from '../ui/executive'

export type StudentLeaderboardEntry = {
  rank: number
  studentId: number
  displayName: string
  points: number
  contributionCount: number
  isCurrentUser: boolean
  hasDiploma?: boolean
}

export type StudentLeaderboardResponse = {
  institutionId: number
  entries: StudentLeaderboardEntry[]
  currentUser: {
    rank: number | null
    points: number
    contributionCount: number
  }
}

type StudentOutstandingLeaderboardProps = {
  limit?: number
}

/**
 * Institution-scoped outstanding-student ranking (student ranking page).
 */
export function StudentOutstandingLeaderboard({
  limit = 10,
}: StudentOutstandingLeaderboardProps) {
  const { token } = useAuth()
  const t = useT()
  const [board, setBoard] = useState<StudentLeaderboardResponse | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const data = await api.get<StudentLeaderboardResponse>(
        `/leaderboard/students?limit=${limit}`,
        { token }
      )
      setBoard(data)
    } catch {
      setBoard(null)
    } finally {
      setLoading(false)
    }
  }, [token, limit])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  if (loading) {
    return (
      <section className="space-y-3" aria-labelledby="student-leaderboard-heading">
        <StudentLeaderboardHeader currentUser={null} />
        <div className="flex min-h-24 items-center justify-center rounded-2xl border border-base-300 bg-base-100">
          <span
            className="loading loading-sm loading-spinner text-primary"
            aria-label={t('student.ranking.loadingAria')}
          />
        </div>
      </section>
    )
  }

  const entries = board?.entries ?? []

  return (
    <section className="space-y-3" aria-labelledby="student-leaderboard-heading">
      <StudentLeaderboardHeader currentUser={board?.currentUser ?? null} />

      {entries.length === 0 ? (
        <EmptyState title={t('student.ranking.emptyTitle')} detail={t('student.ranking.emptyDetail')} />
      ) : (
        <ol className="divide-y divide-base-300 overflow-hidden rounded-2xl border border-base-300 bg-base-100">
          {entries.map((entry) => (
            <StudentLeaderboardRow key={entry.studentId} entry={entry} />
          ))}
        </ol>
      )}
    </section>
  )
}

function StudentLeaderboardHeader({
  currentUser,
}: {
  currentUser: StudentLeaderboardResponse['currentUser'] | null
}) {
  const t = useT()
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 rounded-xl border border-primary/20 bg-primary/10 p-2" aria-hidden>
        <HiTrophy className="h-5 w-5 text-primary" />
      </div>
      <div>
        <h2
          id="student-leaderboard-heading"
          className="text-sm font-semibold uppercase tracking-wider text-base-content/60"
        >
          {t('student.ranking.leaderboardTitle')}
        </h2>
        <p className="mt-1 text-xs text-base-content/55">
          {t('student.ranking.leaderboardSubtitle')}
          {currentUser?.rank != null ? (
            <>
              {' '}
              {t('student.ranking.yourRank')}{' '}
              <span className="font-medium text-base-content/80">#{currentUser.rank}</span>
              {' · '}
              {formatCreditsWithUnit(currentUser.points)}
            </>
          ) : null}
        </p>
      </div>
    </div>
  )
}

function StudentLeaderboardRow({ entry }: { entry: StudentLeaderboardEntry }) {
  const t = useT()
  return (
    <li
      className={`flex items-center gap-3 px-4 py-3 ${entry.isCurrentUser ? 'bg-primary/8' : ''}`}
    >
      <span className="w-8 shrink-0 text-sm font-semibold tabular-nums text-base-content/55">
        #{entry.rank}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-base-content">
          {entry.displayName}
          {entry.isCurrentUser ? (
            <span className="ml-2 text-xs font-normal text-primary">{t('student.ranking.youLabel')}</span>
          ) : null}
          {entry.hasDiploma ? (
            <span className="ml-2 inline-flex items-center gap-1 text-xs font-medium text-primary">
              <HiAcademicCap className="h-3.5 w-3.5" aria-hidden />
              {t('student.ranking.diplomaBadge')}
            </span>
          ) : null}
        </p>
        <p className="text-xs text-base-content/55">
          {formatId(entry.contributionCount)}{' '}
          {entry.contributionCount === 1
            ? t('student.ranking.activityOne')
            : t('student.ranking.activityMany')}
        </p>
      </div>
      <span className="shrink-0 text-sm font-semibold tabular-nums text-primary">
        {formatCreditsWithUnit(entry.points)}
      </span>
    </li>
  )
}