import { type FormEvent } from 'react'
import { HiPlusCircle, HiPower, HiUserPlus } from 'react-icons/hi2'
import { FormField } from '../ui/FormField'
import { SectionCard } from '../ui/executive'
import { formatId } from '../../i18n/format'
import { useT } from '../../i18n/LocaleContext'
import { SuperFormCard, SuperTextField } from './SuperFormCard'
import type { InstitutionCreditPool } from './types'

interface SuperCreateInstitutionFormProps {
  name: string
  code: string
  onNameChange: (value: string) => void
  onCodeChange: (value: string) => void
  onSubmit: (e: FormEvent) => void
}

export const SuperCreateInstitutionForm = ({
  name,
  code,
  onNameChange,
  onCodeChange,
  onSubmit,
}: SuperCreateInstitutionFormProps) => {
  const t = useT()
  return (
    <SuperFormCard
      title={t('super.forms.createInstitutionTitle')}
      subtitle={t('super.forms.createInstitutionSubtitle')}
      titleIcon={<HiPlusCircle aria-hidden />}
      onSubmit={onSubmit}
      submitLabel={t('super.forms.submitCreate')}
    >
      <SuperTextField label={t('super.forms.labelName')} value={name} onChange={onNameChange} required minLength={2} />
      <SuperTextField label={t('super.forms.labelCode')} value={code} onChange={onCodeChange} required minLength={2} />
    </SuperFormCard>
  )
}

interface SuperCreateNgoFormProps {
  name: string
  code: string
  onNameChange: (value: string) => void
  onCodeChange: (value: string) => void
  onSubmit: (e: FormEvent) => void
}

export const SuperCreateNgoForm = ({
  name,
  code,
  onNameChange,
  onCodeChange,
  onSubmit,
}: SuperCreateNgoFormProps) => {
  const t = useT()
  return (
    <SuperFormCard
      title={t('super.forms.createNgoTitle')}
      subtitle={t('super.forms.createNgoSubtitle')}
      titleIcon={<HiPlusCircle aria-hidden />}
      onSubmit={onSubmit}
      submitLabel={t('super.forms.submitCreate')}
    >
      <SuperTextField label={t('super.forms.labelName')} value={name} onChange={onNameChange} required minLength={2} />
      <SuperTextField label={t('super.forms.labelCode')} value={code} onChange={onCodeChange} required minLength={2} />
    </SuperFormCard>
  )
}

interface SuperAllocateCreditsFormProps {
  institutionId: string
  amount: string
  notes: string
  poolPreview: InstitutionCreditPool | null
  onInstitutionIdChange: (value: string) => void
  onAmountChange: (value: string) => void
  onNotesChange: (value: string) => void
  onSubmit: (e: FormEvent) => void
  onPreview: () => void
}

export const SuperAllocateCreditsForm = ({
  institutionId,
  amount,
  notes,
  poolPreview,
  onInstitutionIdChange,
  onAmountChange,
  onNotesChange,
  onSubmit,
  onPreview,
}: SuperAllocateCreditsFormProps) => {
  const t = useT()
  return (
    <SectionCard
      title={t('super.forms.allocateTitle')}
      subtitle={t('super.forms.allocateSubtitle')}
      titleIcon={<HiPlusCircle aria-hidden />}
    >
      <form className="mt-2 grid gap-4" onSubmit={onSubmit}>
        <SuperTextField
          label={t('super.forms.labelInstitutionId')}
          value={institutionId}
          onChange={onInstitutionIdChange}
          required
        />
        <SuperTextField
          label={t('super.forms.labelCredits')}
          value={amount}
          onChange={onAmountChange}
          type="number"
          required
          min={1}
        />
        <SuperTextField label={t('super.forms.labelNotes')} value={notes} onChange={onNotesChange} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary">
            {t('super.forms.allocateCredits')}
          </button>
          <button type="button" className="btn btn-outline" onClick={onPreview}>
            {t('super.forms.viewPool')}
          </button>
        </div>
      </form>
      {poolPreview ? (
        <p className="mt-4 text-sm text-base-content/75">
          {t('super.forms.poolSummary', {
            id: formatId(poolPreview.institutionId),
            remaining: poolPreview.remainingCredits,
            allocated: poolPreview.allocatedCredits,
            utilized: poolPreview.utilizedCredits,
          })}
        </p>
      ) : null}
    </SectionCard>
  )
}

interface SuperPatchStatusFormProps {
  institutionId: string
  status: 'active' | 'inactive'
  onInstitutionIdChange: (value: string) => void
  onStatusChange: (value: 'active' | 'inactive') => void
  onSubmit: (e: FormEvent) => void
}

export const SuperPatchStatusForm = ({
  institutionId,
  status,
  onInstitutionIdChange,
  onStatusChange,
  onSubmit,
}: SuperPatchStatusFormProps) => {
  const t = useT()
  return (
    <SuperFormCard
      title={t('super.forms.patchStatusTitle')}
      subtitle={t('super.forms.patchStatusSubtitle')}
      titleIcon={<HiPower aria-hidden />}
      onSubmit={onSubmit}
      submitLabel={t('super.forms.submitSave')}
      submitClassName="btn btn-outline btn-primary w-fit"
    >
      <SuperTextField
        label={t('super.forms.labelInstitutionIdShort')}
        value={institutionId}
        onChange={onInstitutionIdChange}
        required
      />
      <FormField label={t('super.forms.labelStatus')}>
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as 'active' | 'inactive')}
          className="select select-bordered w-full"
        >
          <option value="active">{t('super.forms.statusActive')}</option>
          <option value="inactive">{t('super.forms.statusInactive')}</option>
        </select>
      </FormField>
    </SuperFormCard>
  )
}

interface SuperAssignNgoAdminFormProps {
  ngoId: string
  userId: string
  onNgoIdChange: (value: string) => void
  onUserIdChange: (value: string) => void
  onSubmit: (e: FormEvent) => void
}

export const SuperAssignNgoAdminForm = ({
  ngoId,
  userId,
  onNgoIdChange,
  onUserIdChange,
  onSubmit,
}: SuperAssignNgoAdminFormProps) => {
  const t = useT()
  return (
    <SuperFormCard
      title={t('super.forms.assignNgoTitle')}
      subtitle={t('super.forms.assignNgoSubtitle')}
      titleIcon={<HiUserPlus aria-hidden />}
      onSubmit={onSubmit}
      submitLabel={t('super.forms.submitAssign')}
      submitClassName="btn btn-outline btn-primary w-fit"
    >
      <SuperTextField label={t('super.forms.labelNgoId')} value={ngoId} onChange={onNgoIdChange} required />
      <SuperTextField label={t('super.forms.labelUserId')} value={userId} onChange={onUserIdChange} required />
    </SuperFormCard>
  )
}

interface SuperBootstrapSchoolAdminFormProps {
  institutionId: string
  fullName: string
  email: string
  password: string
  onInstitutionIdChange: (value: string) => void
  onFullNameChange: (value: string) => void
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onSubmit: (e: FormEvent) => void
}

export const SuperBootstrapSchoolAdminForm = ({
  institutionId,
  fullName,
  email,
  password,
  onInstitutionIdChange,
  onFullNameChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: SuperBootstrapSchoolAdminFormProps) => {
  const t = useT()
  return (
    <SuperFormCard
      title={t('super.forms.bootstrapSchoolTitle')}
      subtitle={t('super.forms.bootstrapSchoolSubtitle')}
      titleIcon={<HiUserPlus aria-hidden />}
      onSubmit={onSubmit}
      submitLabel={t('super.forms.submitCreateAdmin')}
    >
      <SuperTextField
        label={t('super.forms.labelInstitutionIdShort')}
        value={institutionId}
        onChange={onInstitutionIdChange}
        required
      />
      <SuperTextField label={t('super.forms.labelFullName')} value={fullName} onChange={onFullNameChange} required />
      <SuperTextField label={t('super.forms.labelEmail')} value={email} onChange={onEmailChange} type="email" required />
      <SuperTextField
        label={t('super.forms.labelPassword')}
        value={password}
        onChange={onPasswordChange}
        type="password"
        required
        minLength={8}
      />
    </SuperFormCard>
  )
}

interface SuperBootstrapNgoAdminFormProps {
  ngoId: string
  fullName: string
  email: string
  password: string
  onNgoIdChange: (value: string) => void
  onFullNameChange: (value: string) => void
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onSubmit: (e: FormEvent) => void
}

export const SuperBootstrapNgoAdminForm = ({
  ngoId,
  fullName,
  email,
  password,
  onNgoIdChange,
  onFullNameChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: SuperBootstrapNgoAdminFormProps) => {
  const t = useT()
  return (
    <SuperFormCard
      title={t('super.forms.bootstrapNgoTitle')}
      subtitle={t('super.forms.bootstrapNgoSubtitle')}
      titleIcon={<HiUserPlus aria-hidden />}
      onSubmit={onSubmit}
      submitLabel={t('super.forms.submitCreateAdmin')}
    >
      <SuperTextField label={t('super.forms.labelNgoId')} value={ngoId} onChange={onNgoIdChange} required />
      <SuperTextField label={t('super.forms.labelFullName')} value={fullName} onChange={onFullNameChange} required />
      <SuperTextField label={t('super.forms.labelEmail')} value={email} onChange={onEmailChange} type="email" required />
      <SuperTextField
        label={t('super.forms.labelPassword')}
        value={password}
        onChange={onPasswordChange}
        type="password"
        required
        minLength={8}
      />
    </SuperFormCard>
  )
}