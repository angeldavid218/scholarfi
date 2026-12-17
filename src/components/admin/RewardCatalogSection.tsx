import { type FormEvent } from 'react'
import { HiCheck, HiGift, HiPencilSquare, HiXMark } from 'react-icons/hi2'
import { getRedemptionStatusLabel } from '../../i18n'
import { formatCreditsWithUnit, formatId } from '../../i18n/format'
import { useLocale, useT } from '../../i18n/LocaleContext'
import { formatRelativeDate } from '../../utils/dates'
import type { PaginatedMeta } from '../../types'
import { EmptyState, SectionCard } from '../ui/executive'
import { FormField } from '../ui/FormField'
import { Modal } from '../ui/Modal'
import { StatusBadge } from '../ui/StatusBadge'
import { redemptionStatusTone } from '../ui/statusTones'
import { TablePagination } from '../ui/TablePagination'
import { TableShell } from '../ui/TableShell'

export interface CatalogReward {
  id: number
  institutionId: number
  title: string
  description: string | null
  creditCost: number
  isActive: boolean
  source: string
  createdAt: string
  updatedAt: string | null
}

export interface RedemptionRow {
  id: number
  institutionId: number
  userId: number
  studentName: string | null
  rewardId: number
  rewardTitle: string | null
  amount: number
  status: string
  transactionSignature: string | null
  createdAt: string
  updatedAt: string | null
}

export interface EditDraft {
  id: number
  title: string
  description: string
  creditCost: string
}

interface RewardCatalogSectionProps {
  catalog: CatalogReward[]
  title: string
  description: string
  creditCost: string
  busy: boolean
  editDraft: EditDraft | null
  onTitleChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onCreditCostChange: (value: string) => void
  onCreate: (e: FormEvent) => void
  onEdit: (e: FormEvent) => void
  onToggleActive: (row: CatalogReward) => void
  onEditDraftChange: (draft: EditDraft | null) => void
}

export const RewardCatalogSection = ({
  catalog,
  title,
  description,
  creditCost,
  busy,
  editDraft,
  onTitleChange,
  onDescriptionChange,
  onCreditCostChange,
  onCreate,
  onEdit,
  onToggleActive,
  onEditDraftChange,
}: RewardCatalogSectionProps) => {
  const t = useT()
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title={t('admin.internalRewards.catalog.newTitle')}
          subtitle={t('admin.internalRewards.catalog.newSubtitle')}
          titleIcon={<HiGift aria-hidden />}
        >
          <form className="mt-2 grid gap-4" onSubmit={onCreate}>
            <FormField label={t('admin.internalRewards.catalog.titleLabel')}>
              <input
                className="input input-bordered w-full"
                required
                maxLength={200}
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
                placeholder={t('admin.internalRewards.catalog.titlePlaceholder')}
              />
            </FormField>
            <FormField label={t('admin.internalRewards.catalog.descriptionOptional')}>
              <textarea
                className="textarea textarea-bordered w-full"
                rows={3}
                maxLength={2000}
                value={description}
                onChange={(e) => onDescriptionChange(e.target.value)}
              />
            </FormField>
            <FormField label={t('admin.internalRewards.catalog.creditCost')}>
              <input
                type="number"
                min={1}
                required
                className="input input-bordered w-full"
                value={creditCost}
                onChange={(e) => onCreditCostChange(e.target.value)}
              />
            </FormField>
            <button type="submit" className="btn btn-primary w-fit" disabled={busy}>
              {t('admin.internalRewards.catalog.createButton')}
            </button>
          </form>
        </SectionCard>

        <SectionCard
          title={t('admin.internalRewards.catalog.listTitle')}
          subtitle={t('admin.internalRewards.catalog.listSubtitle')}
          titleIcon={<HiPencilSquare aria-hidden />}
        >
          {catalog.length === 0 ? (
            <EmptyState
              title={t('admin.internalRewards.catalog.emptyTitle')}
              detail={t('admin.internalRewards.catalog.emptyDetail')}
            />
          ) : (
            <TableShell>
              <thead>
                <tr>
                  <th>{t('admin.table.title')}</th>
                  <th>{t('admin.table.cost')}</th>
                  <th>{t('common.status')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {catalog.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <p className="font-medium">{row.title}</p>
                      {row.description ? (
                        <p className="mt-0.5 line-clamp-2 text-xs text-base-content/65">{row.description}</p>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap">{formatCreditsWithUnit(row.creditCost)}</td>
                    <td>
                      <StatusBadge tone={row.isActive ? 'success' : 'ghost'}>
                        {row.isActive
                          ? t('admin.internalRewards.catalog.active')
                          : t('admin.internalRewards.catalog.inactive')}
                      </StatusBadge>
                    </td>
                    <td className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={busy}
                        onClick={() =>
                          onEditDraftChange({
                            id: row.id,
                            title: row.title,
                            description: row.description ?? '',
                            creditCost: String(row.creditCost),
                          })
                        }
                      >
                        {t('common.edit')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={busy}
                        onClick={() => onToggleActive(row)}
                      >
                        {row.isActive ? t('admin.actions.deactivate') : t('admin.actions.activate')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          )}
        </SectionCard>
      </div>

      <Modal
        open={editDraft !== null}
        onClose={() => onEditDraftChange(null)}
        title={editDraft ? t('admin.internalRewards.catalog.editModalTitle', { id: editDraft.id }) : ''}
      >
        {editDraft ? (
          <form className="flex flex-col gap-4" onSubmit={onEdit}>
            <FormField label={t('admin.internalRewards.catalog.titleLabel')}>
              <input
                className="input input-bordered w-full"
                required
                maxLength={200}
                value={editDraft.title}
                onChange={(e) => onEditDraftChange({ ...editDraft, title: e.target.value })}
              />
            </FormField>
            <FormField label={t('admin.internalRewards.catalog.descriptionLabel')}>
              <textarea
                className="textarea textarea-bordered w-full"
                rows={3}
                maxLength={2000}
                value={editDraft.description}
                onChange={(e) => onEditDraftChange({ ...editDraft, description: e.target.value })}
              />
            </FormField>
            <FormField label={t('admin.internalRewards.catalog.creditCost')}>
              <input
                type="number"
                min={1}
                required
                className="input input-bordered w-full"
                value={editDraft.creditCost}
                onChange={(e) => onEditDraftChange({ ...editDraft, creditCost: e.target.value })}
              />
            </FormField>
            <div className="modal-action mt-0 flex flex-wrap justify-end gap-2">
              <button type="button" className="btn btn-ghost" onClick={() => onEditDraftChange(null)}>
                {t('common.cancel')}
              </button>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {t('common.save')}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>
    </>
  )
}

interface RedemptionsQueueSectionProps {
  redemptions: RedemptionRow[]
  redemptionMeta: PaginatedMeta | null
  page: number
  perPage: number
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: number) => void
  onApprove: (id: number) => void
  onReject: (id: number) => void
}

export const RedemptionsQueueSection = ({
  redemptions,
  redemptionMeta,
  page,
  perPage,
  onPageChange,
  onPerPageChange,
  onApprove,
  onReject,
}: RedemptionsQueueSectionProps) => {
  const t = useT()
  const { locale } = useLocale()
  return (
    <SectionCard
      title={t('admin.internalRewards.redemptions.title')}
      subtitle={t('admin.internalRewards.redemptions.subtitle')}
      titleIcon={<HiCheck aria-hidden />}
    >
      {(redemptionMeta?.total ?? 0) === 0 ? (
        <EmptyState
          title={t('admin.internalRewards.redemptions.emptyTitle')}
          detail={t('admin.internalRewards.redemptions.emptyDetail')}
        />
      ) : (
        <div className="space-y-3">
          <TableShell>
            <thead>
              <tr>
                <th>{t('admin.table.id')}</th>
                <th>{t('admin.table.student')}</th>
                <th>{t('admin.table.reward')}</th>
                <th>{t('admin.table.cost')}</th>
                <th>{t('common.status')}</th>
                <th>{t('admin.table.requested')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {redemptions.map((r) => (
                <tr key={r.id}>
                  <th>{formatId(r.id)}</th>
                  <td title={t('admin.internalRewards.redemptions.userIdTitle', { id: formatId(r.userId) })}>
                    {r.studentName?.trim() ? r.studentName : formatId(r.userId)}
                  </td>
                  <td>{r.rewardTitle ?? formatId(r.rewardId)}</td>
                  <td className="whitespace-nowrap">{formatCreditsWithUnit(r.amount)}</td>
                  <td>
                    <StatusBadge tone={redemptionStatusTone(r.status)}>
                      {getRedemptionStatusLabel(r.status, locale)}
                    </StatusBadge>
                  </td>
                  <td className="whitespace-nowrap text-sm text-base-content/70">
                    <span title={r.createdAt}>{formatRelativeDate(new Date(r.createdAt))}</span>
                  </td>
                  <td className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm gap-1"
                      onClick={() => onApprove(r.id)}
                    >
                      <HiCheck className="h-4 w-4" aria-hidden />
                      {t('admin.actions.approve')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-error btn-sm gap-1"
                      onClick={() => onReject(r.id)}
                    >
                      <HiXMark className="h-4 w-4" aria-hidden />
                      {t('admin.actions.reject')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <TablePagination
            page={redemptionMeta?.currentPage ?? page}
            perPage={redemptionMeta?.perPage ?? perPage}
            total={redemptionMeta?.total ?? redemptions.length}
            onPageChange={onPageChange}
            onPerPageChange={onPerPageChange}
          />
        </div>
      )}
    </SectionCard>
  )
}
