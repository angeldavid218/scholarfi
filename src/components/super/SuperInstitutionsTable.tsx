import { useState } from 'react'
import { HiArrowPath, HiBuildingOffice2 } from 'react-icons/hi2'
import { getCryptoWalletsLabel, getInstitutionStatusLabel } from '../../i18n'
import { formatId } from '../../i18n/format'
import { useLocale, useT } from '../../i18n/LocaleContext'
import { EmptyState, SectionCard } from '../ui/executive'
import { StatusBadge } from '../ui/StatusBadge'
import { TableShell } from '../ui/TableShell'
import type { InstitutionRow } from './types'

interface SuperInstitutionsTableProps {
  institutions: InstitutionRow[]
  loading: boolean
  onRefresh: () => void
  onToggleWallets: (id: number, currentEnabled: boolean) => void
  onSaveNftBaseImage: (id: number, url: string | null) => Promise<void> | void
}

export const SuperInstitutionsTable = ({
  institutions,
  loading,
  onRefresh,
  onToggleWallets,
  onSaveNftBaseImage,
}: SuperInstitutionsTableProps) => {
  const t = useT()
  const { locale } = useLocale()
  const [draftUrls, setDraftUrls] = useState<Record<number, string>>({})
  const [savingId, setSavingId] = useState<number | null>(null)

  const draftFor = (institution: InstitutionRow) =>
    draftUrls[institution.id] ?? institution.nftBaseImageUrl ?? ''

  const saveUrl = async (institution: InstitutionRow) => {
    const raw = draftFor(institution).trim()
    setSavingId(institution.id)
    try {
      await onSaveNftBaseImage(institution.id, raw === '' ? null : raw)
      setDraftUrls((prev) => {
        const next = { ...prev }
        delete next[institution.id]
        return next
      })
    } finally {
      setSavingId(null)
    }
  }

  return (
    <SectionCard
      title={t('super.institutionsTable.title')}
      subtitle={t('super.institutionsTable.subtitle')}
      actions={
        <button type="button" className="btn btn-outline btn-sm gap-1" onClick={onRefresh}>
          <HiArrowPath className="h-4 w-4" aria-hidden />
          {t('super.institutionsTable.refresh')}
        </button>
      }
      titleIcon={<HiBuildingOffice2 aria-hidden />}
    >
      {loading ? (
        <div className="flex min-h-16 items-center">
          <span className="loading loading-spinner loading-sm" aria-label={t('super.institutionsTable.loading')} />
        </div>
      ) : institutions.length === 0 ? (
        <EmptyState
          title={t('super.institutionsTable.emptyTitle')}
          detail={t('super.institutionsTable.emptyDetail')}
        />
      ) : (
        <TableShell compact>
          <thead>
            <tr>
              <th>{t('super.institutionsTable.colId')}</th>
              <th>{t('super.institutionsTable.colName')}</th>
              <th>{t('super.institutionsTable.colCode')}</th>
              <th>{t('super.institutionsTable.colStatus')}</th>
              <th>{t('super.institutionsTable.colWallets')}</th>
              <th>{t('super.institutionsTable.colNftUrl')}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {institutions.map((institution) => (
              <tr key={institution.id}>
                <th>{formatId(institution.id)}</th>
                <td>{institution.name}</td>
                <td>{institution.code}</td>
                <td>
                  <StatusBadge tone={institution.status === 'active' ? 'success' : 'neutral'}>
                    {getInstitutionStatusLabel(institution.status, locale)}
                  </StatusBadge>
                </td>
                <td>
                  <StatusBadge tone={institution.cryptoWalletsEnabled ? 'success' : 'neutral'}>
                    {getCryptoWalletsLabel(institution.cryptoWalletsEnabled, locale)}
                  </StatusBadge>
                </td>
                <td className="min-w-64">
                  <div className="flex flex-col gap-1">
                    <input
                      type="url"
                      className="input input-bordered input-xs w-full"
                      placeholder={t('super.institutionsTable.nftPlaceholder')}
                      value={draftFor(institution)}
                      onChange={(e) =>
                        setDraftUrls((prev) => ({ ...prev, [institution.id]: e.target.value }))
                      }
                      aria-label={t('super.institutionsTable.nftAria', { name: institution.name })}
                    />
                    <div className="flex gap-1">
                      <button
                        type="button"
                        className="btn btn-xs btn-primary"
                        disabled={savingId === institution.id}
                        onClick={() => void saveUrl(institution)}
                      >
                        {savingId === institution.id
                          ? t('super.institutionsTable.saving')
                          : t('super.institutionsTable.saveArt')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost"
                        disabled={savingId === institution.id || !institution.nftBaseImageUrl}
                        onClick={() => {
                          setDraftUrls((prev) => ({ ...prev, [institution.id]: '' }))
                          void onSaveNftBaseImage(institution.id, null)
                        }}
                      >
                        {t('super.institutionsTable.clear')}
                      </button>
                    </div>
                  </div>
                </td>
                <td>
                  <button
                    type="button"
                    className={`btn btn-xs ${institution.cryptoWalletsEnabled ? 'btn-neutral' : 'btn-primary'}`}
                    onClick={() => onToggleWallets(institution.id, institution.cryptoWalletsEnabled)}
                  >
                    {institution.cryptoWalletsEnabled
                      ? t('super.institutionsTable.disableWallets')
                      : t('super.institutionsTable.enableWallets')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </SectionCard>
  )
}