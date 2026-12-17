import { useCallback, useEffect, useState } from 'react'
import { HiArrowPath, HiArrowTopRightOnSquare, HiBanknotes } from 'react-icons/hi2'
import { api, ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { AlertBanner } from '../../components/ui/AlertBanner'
import { EmptyState, ExecutiveHero, SectionCard } from '../../components/ui/executive'
import { PageSpinner } from '../../components/ui/PageSpinner'
import { TablePagination } from '../../components/ui/TablePagination'
import { formatCreditsWithUnit, formatId } from '../../i18n/format'
import { useT } from '../../i18n/LocaleContext'
import { formatRelativeDate } from '../../utils/dates'
import { solscanTxUrl } from '../../utils/solanaExplorer'
import type { PaginatedMeta, PaginatedPayload } from '../../types'

type RewardRow = {
  id: number
  submissionId: number
  studentId: number
  studentName: string
  amount: number
  postedAt: string | null
  provider?: string
  transactionSignature?: string | null
}

type RewardsHistorySummary = {
  transactionCount: number
  creditsTotal: number
}

/**
 * School admin approval ledger: Credit posted after final admin approval.
 * On-chain proof column: set `VITE_TOKEN_MODE=solana` on the frontend build to match backend `TOKEN_MODE`.
 */
export function AdminBitacoraAprobacionPage() {
  const { token } = useAuth()
  const t = useT()
  const solanaUiEnabled = import.meta.env.VITE_TOKEN_MODE === 'solana'
  const [history, setHistory] = useState<RewardRow[]>([])
  const [historyMeta, setHistoryMeta] = useState<PaginatedMeta | null>(null)
  const [summary, setSummary] = useState<RewardsHistorySummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [historyPage, setHistoryPage] = useState(1)
  const [historyPerPage, setHistoryPerPage] = useState(10)

  const load = useCallback(async () => {
    if (!token) return
    setError(null)
    setLoading(true)
    try {
      const [h, s] = await Promise.all([
        api.get<PaginatedPayload<RewardRow>>(
          `/rewards/history?page=${historyPage}&perPage=${historyPerPage}`,
          { token }
        ),
        api.get<RewardsHistorySummary>('/rewards/history/summary', { token }),
      ])
      setHistory(Array.isArray(h?.items) ? h.items : [])
      setHistoryMeta(h?.meta ?? null)
      setSummary(s)
    } catch (e) {
      setError(e instanceof ApiError ? getApiErrorMessage(e.body) : t('common.loadError'))
    } finally {
      setLoading(false)
    }
  }, [historyPage, historyPerPage, token, t])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  if (loading) return <PageSpinner />

  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('admin.schoolAdminEyebrow')}
        title={t('admin.bitacora.title')}
        subtitle={t('admin.bitacora.subtitle')}
      />

      {error ? <AlertBanner tone="error">{error}</AlertBanner> : null}

      <SectionCard
        title={t('admin.bitacora.historyTitle')}
        subtitle={t('admin.bitacora.historySubtitle')}
        actions={
          <button type="button" className="btn btn-outline btn-sm gap-1" onClick={() => load()}>
            <HiArrowPath className="h-4 w-4" aria-hidden />
            {t('admin.actions.refresh')}
          </button>
        }
        titleIcon={<HiBanknotes aria-hidden />}
      >
        <div className="mb-4 flex w-full flex-wrap items-baseline gap-2 border-b border-base-300 pb-3">
          <p className="text-sm text-base-content/70">{t('admin.bitacora.totalDistributed')}</p>
          <p className="ml-auto shrink-0 text-right text-lg font-semibold tabular-nums text-secondary">
            {formatCreditsWithUnit(summary?.creditsTotal ?? 0)}
          </p>
        </div>

        {history.length === 0 ? (
          <EmptyState title={t('admin.bitacora.emptyTitle')} detail={t('admin.bitacora.emptyDetail')} />
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto">
              <table className="table table-zebra table-sm">
                <thead>
                  <tr>
                    <th>{t('admin.table.id')}</th>
                    <th>{t('admin.table.submission')}</th>
                    <th>{t('admin.table.student')}</th>
                    <th>{t('admin.table.credits')}</th>
                    <th>{t('admin.table.published')}</th>
                    {solanaUiEnabled ? (
                      <th className="whitespace-nowrap">{t('admin.table.proof')}</th>
                    ) : null}
                  </tr>
                </thead>
                <tbody>
                  {history.map((r) => {
                    const hasTxProof =
                      r.provider === 'solana' &&
                      typeof r.transactionSignature === 'string' &&
                      r.transactionSignature.length > 0
                    const explorerUrl = hasTxProof ? solscanTxUrl(r.transactionSignature!) : null

                    return (
                      <tr key={r.id}>
                        <th>{formatId(r.id)}</th>
                        <td>{formatId(r.submissionId)}</td>
                        <td>{r.studentName}</td>
                        <td className="font-medium tabular-nums text-secondary">
                          {formatCreditsWithUnit(r.amount)}
                        </td>
                        <td className="text-xs text-base-content/70">
                          <span title={r.postedAt ?? undefined}>
                            {r.postedAt ? formatRelativeDate(new Date(r.postedAt)) : '—'}
                          </span>
                        </td>
                        {solanaUiEnabled ? (
                          <td className="text-xs">
                            {hasTxProof && explorerUrl ? (
                              <a
                                href={explorerUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex max-w-[14rem] items-center gap-2 text-primary underline-offset-2 hover:underline"
                                title={t('admin.bitacora.txLinkTitle')}
                              >
                                <span className="truncate font-medium text-base-content/85">
                                  {t('admin.bitacora.txLinkLabel')}
                                </span>
                                <HiArrowTopRightOnSquare className="h-4 w-4 shrink-0" aria-hidden />
                                <span className="sr-only">{t('admin.bitacora.txLinkSr')}</span>
                              </a>
                            ) : (
                              <span className="text-base-content/50">—</span>
                            )}
                          </td>
                        ) : null}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={historyMeta?.currentPage ?? historyPage}
              perPage={historyMeta?.perPage ?? historyPerPage}
              total={historyMeta?.total ?? history.length}
              onPageChange={(nextPage) => setHistoryPage(nextPage)}
              onPerPageChange={(nextPerPage) => {
                setHistoryPerPage(nextPerPage)
                setHistoryPage(1)
              }}
            />
          </div>
        )}
      </SectionCard>
    </div>
  )
}