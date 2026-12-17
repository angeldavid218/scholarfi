import { HiArrowPath, HiGlobeAlt } from 'react-icons/hi2'
import { formatId } from '../../i18n/format'
import { useT } from '../../i18n/LocaleContext'
import { EmptyState, SectionCard } from '../ui/executive'
import { StatusBadge } from '../ui/StatusBadge'
import { TableShell } from '../ui/TableShell'
import type { NgoRow } from './types'

interface SuperNgosTableProps {
  ngos: NgoRow[]
  loading: boolean
  onRefresh: () => void
  onToggleStatus: (id: number, currentStatus: boolean) => void
}

export const SuperNgosTable = ({ ngos, loading, onRefresh, onToggleStatus }: SuperNgosTableProps) => {
  const t = useT()

  return (
    <SectionCard
      title={t('super.ngosTable.title')}
      subtitle={t('super.ngosTable.subtitle')}
      actions={
        <button type="button" className="btn btn-outline btn-sm gap-1" onClick={onRefresh}>
          <HiArrowPath className="h-4 w-4" aria-hidden />
          {t('super.ngosTable.refresh')}
        </button>
      }
      titleIcon={<HiGlobeAlt aria-hidden />}
    >
      {loading ? (
        <div className="flex min-h-16 items-center">
          <span className="loading loading-spinner loading-sm" aria-label={t('super.ngosTable.loading')} />
        </div>
      ) : ngos.length === 0 ? (
        <EmptyState title={t('super.ngosTable.emptyTitle')} detail={t('super.ngosTable.emptyDetail')} />
      ) : (
        <TableShell compact>
          <thead>
            <tr>
              <th>{t('super.ngosTable.colId')}</th>
              <th>{t('super.ngosTable.colName')}</th>
              <th>{t('super.ngosTable.colCode')}</th>
              <th>{t('super.ngosTable.colStatus')}</th>
              <th>{t('super.ngosTable.colActions')}</th>
            </tr>
          </thead>
          <tbody>
            {ngos.map((ngo) => (
              <tr key={ngo.id}>
                <th>{formatId(ngo.id)}</th>
                <td>{ngo.name}</td>
                <td>{ngo.code}</td>
                <td>
                  <StatusBadge tone={ngo.status ? 'success' : 'neutral'}>
                    {ngo.status ? t('super.ngosTable.statusActive') : t('super.ngosTable.statusInactive')}
                  </StatusBadge>
                </td>
                <td>
                  <button
                    type="button"
                    className={`btn btn-xs ${ngo.status ? 'btn-neutral' : 'btn-primary'}`}
                    onClick={() => onToggleStatus(ngo.id, ngo.status)}
                  >
                    {ngo.status ? t('super.ngosTable.deactivate') : t('super.ngosTable.activate')}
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