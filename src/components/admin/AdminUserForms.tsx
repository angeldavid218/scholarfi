import { type FormEvent } from 'react'
import { HiUserGroup, HiUserPlus } from 'react-icons/hi2'
import { useT } from '../../i18n/LocaleContext'
import { FormField } from '../ui/FormField'
import { SectionCard } from '../ui/executive'

type InstitutionRole = 'teacher' | 'student' | 'school_admin'

interface AdminCreateUserFormProps {
  fullName: string
  email: string
  password: string
  role: InstitutionRole
  onFullNameChange: (value: string) => void
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onRoleChange: (value: InstitutionRole) => void
  onSubmit: (e: FormEvent) => void
}

export const AdminCreateUserForm = ({
  fullName,
  email,
  password,
  role,
  onFullNameChange,
  onEmailChange,
  onPasswordChange,
  onRoleChange,
  onSubmit,
}: AdminCreateUserFormProps) => {
  const t = useT()
  return (
    <SectionCard
      title={t('admin.userForms.createTitle')}
      subtitle={t('admin.userForms.createSubtitle')}
      titleIcon={<HiUserPlus aria-hidden />}
    >
      <form className="mt-2 grid gap-4" onSubmit={onSubmit}>
        <FormField label={t('admin.userForms.fullName')}>
          <input
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            required
            minLength={2}
            className="input input-bordered w-full"
          />
        </FormField>
        <FormField label={t('admin.table.email')}>
          <input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            required
            className="input input-bordered w-full"
          />
        </FormField>
        <FormField label={t('admin.userForms.password')}>
          <input
            type="password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            required
            minLength={8}
            className="input input-bordered w-full"
          />
        </FormField>
        <FormField label={t('admin.table.role')}>
          <select
            value={role}
            onChange={(e) => onRoleChange(e.target.value as InstitutionRole)}
            className="select select-bordered w-full"
          >
            <option value="student">{t('shared.roleStudent')}</option>
            <option value="teacher">{t('shared.roleTeacher')}</option>
            <option value="school_admin">{t('shared.roleSchoolAdmin')}</option>
          </select>
        </FormField>
        <button type="submit" className="btn btn-primary w-fit">
          {t('admin.actions.create')}
        </button>
      </form>
    </SectionCard>
  )
}

interface AdminAssignRoleFormProps {
  userId: string
  role: InstitutionRole
  onUserIdChange: (value: string) => void
  onRoleChange: (value: InstitutionRole) => void
  onSubmit: (e: FormEvent) => void
}

export const AdminAssignRoleForm = ({
  userId,
  role,
  onUserIdChange,
  onRoleChange,
  onSubmit,
}: AdminAssignRoleFormProps) => {
  const t = useT()
  return (
    <SectionCard
      title={t('admin.userForms.assignTitle')}
      subtitle={t('admin.userForms.assignSubtitle')}
      titleIcon={<HiUserGroup aria-hidden />}
    >
      <p className="text-sm text-base-content/70">{t('admin.userForms.assignHint')}</p>
      <form className="mt-2 grid max-w-xl gap-4" onSubmit={onSubmit}>
        <FormField label={t('admin.userForms.userId')}>
          <input
            value={userId}
            onChange={(e) => onUserIdChange(e.target.value)}
            required
            className="input input-bordered w-full"
          />
        </FormField>
        <FormField label={t('admin.table.role')}>
          <select
            value={role}
            onChange={(e) => onRoleChange(e.target.value as InstitutionRole)}
            className="select select-bordered w-full"
          >
            <option value="student">{t('shared.roleStudent')}</option>
            <option value="teacher">{t('shared.roleTeacher')}</option>
            <option value="school_admin">{t('shared.roleSchoolAdmin')}</option>
          </select>
        </FormField>
        <button type="submit" className="btn btn-outline btn-primary w-fit">
          {t('common.save')}
        </button>
      </form>
    </SectionCard>
  )
}