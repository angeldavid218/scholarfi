import { useCallback, useEffect, useState } from 'react'
import { HiArrowPath, HiArrowTopRightOnSquare, HiCheckBadge } from 'react-icons/hi2'
import { api, ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { AlertBanner } from '../../components/ui/AlertBanner'
import { EmptyState, ExecutiveHero, KpiStrip, SectionCard } from '../../components/ui/executive'
import { PageSpinner } from '../../components/ui/PageSpinner'
import { formatId } from '../../i18n/format'
import { useT } from '../../i18n/LocaleContext'
import type { TParams } from '../../i18n'
import { solscanTxUrl } from '../../utils/solanaExplorer'

type MilestoneCandidate = {
  studentId: number
  displayName: string
  rewardedCount: number
  status: 'eligible' | 'attested' | 'failed' | 'pending'
  attestationPda: string | null
  attestationSignature: string | null
  explorerUrl: string | null
}

type Preview = {
  institutionId: number
  sasEnabled: boolean
  onChainEnabled: boolean
  milestoneTitle: string
  threshold: number
  achievementKey: string
  summary: {
    eligible: number
    attested: number
    failed: number
    pending: number
    total: number
  }
  candidates: MilestoneCandidate[]
}

type AttestResult = {
  studentId: number
  institutionId: number
  achievementKey: string
  title: string
  rewardedCount: number
  status: 'attested' | 'already_attested' | 'skipped' | 'failed'
  attestationPda?: string
  attestationSignature?: string | null
  errorMessage?: string
  explorerUrl: string | null
  txExplorerUrl: string | null
}

type RunResponse = {
  results: AttestResult[]
  summary: {
    attested: number
    alreadyAttested: number
    skipped: number
    failed: number
  }
}

type TranslateFn = (key: string, params?: TParams) => string

function AttestStatusBadge({ status }: { status: string }) {
  const t = useT()
  let tone = 'badge-ghost'
  let labelKey = ''
  switch (status) {
    case 'attested':
    case 'already_attested':
      tone = 'badge-success'
      labelKey = 'admin.attestations.status.attested'
      break
    case 'eligible':
      tone = 'badge-primary'
      labelKey = 'admin.attestations.status.eligible'
      break
    case 'failed':
      tone = 'badge-error'
      labelKey = 'admin.attestations.status.failed'
      break
    case 'pending':
      tone = 'badge-warning'
      labelKey = 'admin.attestations.status.pending'
      break
    case 'skipped':
      tone = 'badge-ghost'
      labelKey = 'admin.attestations.status.skipped'
      break
    default:
      return <span className="badge badge-ghost badge-sm">{status}</span>
  }
  return <span className={`badge ${tone} badge-sm`}>{t(labelKey)}</span>
}

function attestResultLabel(status: AttestResult['status'], t: TranslateFn) {
  switch (status) {
    case 'attested':
      return t('admin.attestations.result.attested')
    case 'already_attested':
      return t('admin.attestations.result.already_attested')
    case 'skipped':
      return t('admin.attestations.result.skipped')
    case 'failed':
      return t('admin.attestations.result.failed')
    default:
      return status
  }
}

function formatRunSuccessMessage(summary: RunResponse['summary'], t: TranslateFn) {
  const parts: string[] = []
  if (summary.attested > 0) {
    parts.push(
      summary.attested === 1
        ? t('admin.attestations.runSummary.oneIssued')
        : t('admin.attestations.runSummary.manyIssued', { count: summary.attested })
    )
  }
  if (summary.alreadyAttested > 0) {
    parts.push(
      summary.alreadyAttested === 1
        ? t('admin.attestations.runSummary.oneExisted')
        : t('admin.attestations.runSummary.manyExisted', { count: summary.alreadyAttested })
    )
  }
  if (summary.failed > 0) {
    parts.push(
      summary.failed === 1
        ? t('admin.attestations.runSummary.oneFailed')
        : t('admin.attestations.runSummary.manyFailed', { count: summary.failed })
    )
  }
  if (parts.length === 0) {
    return t('admin.attestations.runSummary.none')
  }
  return t('admin.attestations.runSummary.done', { parts: parts.join(', ') })
}

/**
 * School admin: preview eligible students and batch-issue milestone SAS attestations.
 */
export function AdminAttestationsPage() {
  const { token } = useAuth()
  const t = useT()
  const [preview, setPreview] = useState<Preview | null>(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [runResults, setRunResults] = useState<RunResponse | null>(null)

  const load = useCallback(async () => {
    if (!token) return
    setError(null)
    setLoading(true)
    try {
      const data = await api.get<Preview>('/attestations/milestones/preview', { token })
      setPreview(data)
    } catch (e) {
      setPreview(null)
      setError(e instanceof ApiError ? getApiErrorMessage(e.body) : t('common.loadError'))
    } finally {
      setLoading(false)
    }
  }, [token, t])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  async function runBatch() {
    if (!token) return
    setRunning(true)
    setError(null)
    setMsg(null)
    setRunResults(null)
    try {
      const result = await api.post<RunResponse>('/attestations/milestones/run', { token })
      setRunResults(result)
      setMsg(formatRunSuccessMessage(result.summary, t))
      await load()
    } catch (e) {
      setError(
        e instanceof ApiError ? getApiErrorMessage(e.body) : t('admin.attestations.loadRunError')
      )
    } finally {
      setRunning(false)
    }
  }

  if (loading) return <PageSpinner />

  const summary = preview?.summary
  const canRun =
    Boolean(preview?.sasEnabled) &&
    Boolean(preview?.onChainEnabled) &&
    (summary?.eligible ?? 0) > 0 &&
    !running

  return (
    <div className="space-y-6">
      <ExecutiveHero
        eyebrow={t('admin.sasEyebrow')}
        title={t('admin.attestations.title')}
        subtitle={t('admin.attestations.subtitle')}
        leadingIcon={<HiCheckBadge />}
      />

      {error ? <AlertBanner tone="error">{error}</AlertBanner> : null}
      {msg ? <AlertBanner tone="success">{msg}</AlertBanner> : null}

      {!preview?.sasEnabled ? (
        <div role="status" className="alert alert-info text-sm">
          {t('admin.attestations.sasInfo')}
        </div>
      ) : null}
      {preview?.sasEnabled && !preview.onChainEnabled ? (
        <div role="status" className="alert alert-warning text-sm">
          {t('admin.attestations.onChainWarning')}
        </div>
      ) : null}

      {summary ? (
        <KpiStrip
          items={[
            {
              label: t('admin.attestations.kpiEligible'),
              value: formatId(summary.eligible),
              hint: t('admin.attestations.kpiEligibleHint'),
            },
            {
              label: t('admin.attestations.kpiAttested'),
              value: formatId(summary.attested),
              hint: t('admin.attestations.kpiAttestedHint'),
            },
            {
              label: t('admin.attestations.kpiFailed'),
              value: formatId(summary.failed),
              hint: t('admin.attestations.kpiFailedHint'),
            },
            {
              label: t('admin.attestations.kpiTotal'),
              value: formatId(summary.total),
              hint: preview?.milestoneTitle,
            },
          ]}
        />
      ) : null}

      <SectionCard
        title={t('admin.attestations.candidatesTitle')}
        subtitle={t('admin.attestations.candidatesSubtitle', {
          title: preview?.milestoneTitle ?? '—',
          threshold: preview?.threshold ?? 2,
        })}
        titleIcon={<HiCheckBadge aria-hidden />}
        actions={
          <button type="button" className="btn btn-outline btn-sm gap-1" onClick={() => load()}>
            <HiArrowPath className="h-4 w-4" aria-hidden />
            {t('admin.actions.refresh')}
          </button>
        }
      >
        {!preview?.candidates?.length ? (
          <EmptyState
            title={t('admin.attestations.emptyTitle')}
            detail={t('admin.attestations.emptyDetail')}
          />
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="table table-zebra table-sm">
                <thead>
                  <tr>
                    <th>{t('admin.table.student')}</th>
                    <th>{t('admin.table.activities')}</th>
                    <th>{t('common.status')}</th>
                    <th>{t('admin.table.proof')}</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.candidates.map((row) => (
                    <tr key={row.studentId}>
                      <td>
                        <span className="font-medium">{row.displayName}</span>
                        <span className="ml-2 text-xs text-base-content/55">#{formatId(row.studentId)}</span>
                      </td>
                      <td className="tabular-nums">{row.rewardedCount}</td>
                      <td>
                        <AttestStatusBadge status={row.status} />
                      </td>
                      <td className="text-xs">
                        {row.explorerUrl ? (
                          <a
                            href={row.explorerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline"
                          >
                            {t('admin.attestations.viewAttestation')}
                            <HiArrowTopRightOnSquare className="h-4 w-4" aria-hidden />
                          </a>
                        ) : row.attestationSignature && row.attestationSignature !== 'existing' ? (
                          <a
                            href={solscanTxUrl(row.attestationSignature)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline"
                          >
                            {t('admin.attestations.viewTx')}
                            <HiArrowTopRightOnSquare className="h-4 w-4" aria-hidden />
                          </a>
                        ) : (
                          <span className="text-base-content/50">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button type="button" className="btn btn-primary" disabled={!canRun} onClick={runBatch}>
              {running ? (
                <span className="loading loading-spinner loading-sm" aria-label={t('admin.attestations.issuingAria')} />
              ) : (
                t('admin.attestations.issueButton')
              )}
            </button>
            {!canRun && (summary?.eligible ?? 0) === 0 && preview?.sasEnabled && preview?.onChainEnabled ? (
              <p className="text-sm text-base-content/65">
                {t('admin.attestations.allDoneHint')}
              </p>
            ) : null}
          </div>
        )}
      </SectionCard>

      {runResults?.results?.length ? (
        <SectionCard
          title={t('admin.attestations.runResultTitle')}
          subtitle={t('admin.attestations.runResultSubtitle')}
        >
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>{t('admin.table.student')}</th>
                  <th>{t('admin.table.result')}</th>
                  <th>{t('admin.table.detail')}</th>
                  <th>{t('admin.table.link')}</th>
                </tr>
              </thead>
              <tbody>
                {runResults.results.map((row) => (
                  <tr key={row.studentId}>
                    <td className="tabular-nums">#{formatId(row.studentId)}</td>
                    <td>
                      <AttestStatusBadge status={row.status} />
                    </td>
                    <td className="text-sm">
                      {attestResultLabel(row.status, t)}
                      {row.errorMessage ? (
                        <span className="mt-0.5 block text-xs text-error">{row.errorMessage}</span>
                      ) : null}
                    </td>
                    <td className="text-xs">
                      {row.explorerUrl ? (
                        <a
                          href={row.explorerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline"
                        >
                          {t('admin.attestations.linkAttestation')}
                          <HiArrowTopRightOnSquare className="h-4 w-4" aria-hidden />
                        </a>
                      ) : row.txExplorerUrl ? (
                        <a
                          href={row.txExplorerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline"
                        >
                          {t('admin.attestations.linkTx')}
                          <HiArrowTopRightOnSquare className="h-4 w-4" aria-hidden />
                        </a>
                      ) : (
                        <span className="text-base-content/50">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : null}
    </div>
  )
}
