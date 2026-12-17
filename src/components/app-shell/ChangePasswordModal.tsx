import { useState, type FormEvent } from 'react'
import { ApiError, getApiErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { useT } from '../../i18n/LocaleContext'
import { AlertBanner } from '../ui/AlertBanner'
import { FormField } from '../ui/FormField'
import { LoadingButton } from '../ui/LoadingButton'
import { Modal } from '../ui/Modal'

interface ChangePasswordModalProps {
  open: boolean
  onClose: () => void
}

export const ChangePasswordModal = ({ open, onClose }: ChangePasswordModalProps) => {
  const { changePassword } = useAuth()
  const t = useT()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const resetFields = () => {
    setCurrentPassword('')
    setNewPassword('')
    setPasswordConfirmation('')
    setError(null)
    setSuccess(null)
  }

  const handleClose = () => {
    if (submitting) return
    resetFields()
    onClose()
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    if (newPassword !== passwordConfirmation) {
      setError(t('shell.passwordMismatch'))
      return
    }
    setSubmitting(true)
    try {
      await changePassword(currentPassword, newPassword, passwordConfirmation)
      setSuccess(t('shell.passwordUpdated'))
      setCurrentPassword('')
      setNewPassword('')
      setPasswordConfirmation('')
    } catch (err) {
      setError(
        err instanceof ApiError ? getApiErrorMessage(err.body) : t('shell.passwordChangeFailed')
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open={open} onClose={handleClose} closeDisabled={submitting} title={t('shell.passwordModalTitle')}>
      <p className="text-sm text-base-content/70">{t('shell.passwordModalHint')}</p>
      {error ? <AlertBanner tone="error" className="mt-4">{error}</AlertBanner> : null}
      {success ? <AlertBanner tone="success" className="mt-4">{success}</AlertBanner> : null}
      <form className="mt-4 flex flex-col gap-3" onSubmit={(e) => void onSubmit(e)}>
        <FormField label={t('shell.currentPassword')}>
          <input
            type="password"
            autoComplete="current-password"
            className="input input-bordered w-full"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </FormField>
        <FormField label={t('shell.newPassword')}>
          <input
            type="password"
            autoComplete="new-password"
            className="input input-bordered w-full"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            maxLength={32}
            required
          />
        </FormField>
        <FormField label={t('shell.confirmPassword')}>
          <input
            type="password"
            autoComplete="new-password"
            className="input input-bordered w-full"
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            minLength={8}
            maxLength={32}
            required
          />
        </FormField>
        <div className="modal-action">
          <button type="button" className="btn btn-ghost" onClick={handleClose} disabled={submitting}>
            {t('common.close')}
          </button>
          <LoadingButton
            type="submit"
            className="btn btn-primary"
            loading={submitting}
            loadingLabel={t('common.saving')}
          >
            {t('common.save')}
          </LoadingButton>
        </div>
      </form>
    </Modal>
  )
}
