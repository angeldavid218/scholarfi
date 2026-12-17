import { type ChangeEvent, type FormEvent } from 'react'
import { HiArrowUpTray, HiUserGroup } from 'react-icons/hi2'
import { getGroupImportFieldLabel } from '../../i18n'
import { useLocale, useT } from '../../i18n/LocaleContext'
import {
  GROUP_IMPORT_FIELDS,
  type GroupImportColumnMapping,
  type GroupImportField,
} from '../../utils/csvParser'
import { AlertBanner } from '../ui/AlertBanner'
import { EmptyState, KpiStrip, SectionCard } from '../ui/executive'
import { FormField } from '../ui/FormField'
import { LoadingButton } from '../ui/LoadingButton'
import { Modal } from '../ui/Modal'
import { TableShell } from '../ui/TableShell'

export interface ImportRowResult {
  row: number
  status: 'created' | 'updated' | 'skipped' | 'error'
  studentEmail?: string
  subject?: string
  section?: string | null
  message?: string
}

export interface ImportSummary {
  dryRun: boolean
  subjectsCreated: number
  groupsCreated: number
  studentsCreated: number
  enrollmentsUpserted: number
  teacherLinksUpserted: number
  rowResults: ImportRowResult[]
  errors: Array<{ row: number; field: string; message: string }>
}

const PREVIEW_SAMPLE_ROWS = 20

const isFieldRequired = (field: GroupImportField): boolean =>
  field === 'student_email' || field === 'registration_number'

const isFieldConditionallyRequired = (field: GroupImportField): boolean =>
  field === 'subject' || field === 'class_name'

interface GroupCsvImportPanelProps {
  fileError: string | null
  csvHeaders: string[]
  columnMapping: GroupImportColumnMapping
  mappingError: string | null
  canImport: boolean
  importingAction: 'preview' | 'import' | null
  importMsg: string | null
  importSummary: ImportSummary | null
  previewOpen: boolean
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void
  onMappingChange: (field: GroupImportField, csvColumn: string) => void
  onDownloadTemplate: () => void
  onPreview: () => void
  onImport: (e?: FormEvent) => void
  onClosePreview: () => void
}

export const GroupCsvImportPanel = ({
  fileError,
  csvHeaders,
  columnMapping,
  mappingError,
  canImport,
  importingAction,
  importMsg,
  importSummary,
  previewOpen,
  onFileChange,
  onMappingChange,
  onDownloadTemplate,
  onPreview,
  onImport,
  onClosePreview,
}: GroupCsvImportPanelProps) => {
  const t = useT()
  const { locale } = useLocale()
  const rowStatusLabel = (status: ImportRowResult['status']) => t(`csvImport.rowStatus.${status}`)

  return (
    <>
      <SectionCard
        title={t('csvImport.panel.title')}
        subtitle={t('csvImport.panel.subtitle')}
        titleIcon={<HiArrowUpTray aria-hidden />}
      >
        <form className="mt-2 grid max-w-3xl gap-4" onSubmit={(e) => onImport(e)}>
          <p className="text-sm text-base-content/70">{t('csvImport.panel.intro')}</p>
          <button type="button" className="btn btn-ghost btn-sm w-fit" onClick={onDownloadTemplate}>
            {t('csvImport.panel.btnDownloadTemplate')}
          </button>
          <input
            type="file"
            accept=".csv,text/csv"
            className="file-input file-input-bordered w-full max-w-md"
            onChange={onFileChange}
          />
          {fileError ? <AlertBanner tone="error">{fileError}</AlertBanner> : null}

          {csvHeaders.length > 0 ? (
            <div className="space-y-3 rounded-box border border-base-300 bg-base-200/40 p-4">
              <div>
                <p className="text-sm font-medium">{t('csvImport.panel.columnMappingTitle')}</p>
                <p className="mt-1 text-sm text-base-content/70">
                  {t('csvImport.panel.columnsDetected')} {csvHeaders.join(', ')}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {GROUP_IMPORT_FIELDS.map((field) => (
                  <FormField
                    key={field}
                    label={
                      <>
                        {getGroupImportFieldLabel(field, locale)}
                        {isFieldRequired(field) ? (
                          <span className="ml-1 text-error">{t('csvImport.panel.requiredMark')}</span>
                        ) : isFieldConditionallyRequired(field) ? (
                          <span className="ml-1 text-base-content/50">{t('csvImport.panel.oneOfTwo')}</span>
                        ) : (
                          <span className="ml-1 text-base-content/50">{t('csvImport.panel.optional')}</span>
                        )}
                      </>
                    }
                  >
                    <select
                      className="select select-bordered select-sm w-full"
                      value={columnMapping[field] ?? ''}
                      onChange={(e) => onMappingChange(field, e.target.value)}
                    >
                      <option value="">{t('csvImport.panel.doNotImport')}</option>
                      {csvHeaders.map((header) => (
                        <option key={`${field}-${header}`} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </FormField>
                ))}
              </div>
              {mappingError ? (
                <AlertBanner tone="warning">{mappingError}</AlertBanner>
              ) : (
                <p className="text-sm text-success">{t('csvImport.panel.mappingValid')}</p>
              )}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <LoadingButton
              className="btn btn-outline gap-1"
              disabled={!canImport || importingAction !== null}
              loading={importingAction === 'preview'}
              loadingLabel={t('csvImport.panel.previewLoading')}
              onClick={onPreview}
            >
              {t('csvImport.panel.btnPreview')}
            </LoadingButton>
            <LoadingButton
              type="submit"
              className="btn btn-primary gap-1"
              disabled={!canImport || importingAction !== null}
              loading={importingAction === 'import'}
              loadingLabel={t('csvImport.panel.importLoading')}
            >
              {t('csvImport.panel.btnImport')}
            </LoadingButton>
          </div>
          {importMsg && !previewOpen ? (
            <AlertBanner
              tone={importSummary && importSummary.errors.length > 0 ? 'warning' : 'success'}
            >
              {importMsg}
            </AlertBanner>
          ) : null}
          {importSummary && importSummary.errors.length > 0 && !previewOpen ? (
            <TableShell compact>
              <thead>
                <tr>
                  <th>{t('csvImport.panel.colRow')}</th>
                  <th>{t('csvImport.panel.colField')}</th>
                  <th>{t('csvImport.panel.colError')}</th>
                </tr>
              </thead>
              <tbody>
                {importSummary.errors.map((rowErr) => (
                  <tr key={`${rowErr.row}-${rowErr.field}`}>
                    <td>{rowErr.row}</td>
                    <td>{rowErr.field}</td>
                    <td>{rowErr.message}</td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          ) : null}
        </form>
      </SectionCard>

      <Modal
        open={previewOpen && importSummary !== null}
        onClose={onClosePreview}
        title={t('csvImport.panel.previewModalTitle')}
        size="4xl"
      >
        {importSummary ? (
          <div className="space-y-4">
            <p className="text-sm text-base-content/70">{t('csvImport.panel.previewIntro')}</p>
            <KpiStrip
              items={[
                { label: t('csvImport.panel.kpiNewStudents'), value: importSummary.studentsCreated },
                { label: t('csvImport.panel.kpiNewClasses'), value: importSummary.groupsCreated },
                { label: t('csvImport.panel.kpiNewSubjects'), value: importSummary.subjectsCreated },
                { label: t('csvImport.panel.kpiEnrollments'), value: importSummary.enrollmentsUpserted },
              ]}
            />
            {importSummary.errors.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-medium text-warning">
                  {t('csvImport.panel.errorRowsWarning', { count: importSummary.errors.length })}
                </p>
                <div className="max-h-48 overflow-x-auto overflow-y-auto rounded-lg border border-base-300">
                  <table className="table table-zebra table-sm">
                    <thead>
                      <tr>
                        <th>{t('csvImport.panel.colRow')}</th>
                        <th>{t('csvImport.panel.colField')}</th>
                        <th>{t('csvImport.panel.colError')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importSummary.errors.map((rowErr) => (
                        <tr key={`${rowErr.row}-${rowErr.field}`}>
                          <td>{rowErr.row}</td>
                          <td>{rowErr.field}</td>
                          <td>{rowErr.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
            {importSummary.rowResults.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  {t('csvImport.panel.sampleRows')}
                  {importSummary.rowResults.length > PREVIEW_SAMPLE_ROWS
                    ? t('csvImport.panel.sampleRowsFirst', {
                        shown: PREVIEW_SAMPLE_ROWS,
                        total: importSummary.rowResults.length,
                      })
                    : t('csvImport.panel.sampleRowsCount', { count: importSummary.rowResults.length })}
                </p>
                <div className="max-h-64 overflow-x-auto overflow-y-auto rounded-lg border border-base-300">
                  <table className="table table-zebra table-sm">
                    <thead>
                      <tr>
                        <th>{t('csvImport.panel.colRow')}</th>
                        <th>{t('csvImport.panel.colStudent')}</th>
                        <th>{t('csvImport.panel.colSubject')}</th>
                        <th>{t('csvImport.panel.colSection')}</th>
                        <th>{t('csvImport.panel.colStatus')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importSummary.rowResults.slice(0, PREVIEW_SAMPLE_ROWS).map((row) => (
                        <tr key={row.row}>
                          <td>{row.row}</td>
                          <td>{row.studentEmail ?? '—'}</td>
                          <td>{row.subject ?? '—'}</td>
                          <td>{row.section ?? '—'}</td>
                          <td>
                            <span className={row.status === 'error' ? 'text-error' : 'text-base-content/80'}>
                              {rowStatusLabel(row.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
            <div className="modal-action mt-2 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={importingAction !== null}
                onClick={onClosePreview}
              >
                {t('csvImport.panel.btnClose')}
              </button>
              <LoadingButton
                className="btn btn-primary gap-1"
                disabled={importingAction !== null}
                loading={importingAction === 'import'}
                loadingLabel={t('csvImport.panel.importLoading')}
                onClick={() => onImport()}
              >
                {t('csvImport.panel.confirmImport')}
              </LoadingButton>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  )
}

interface GroupRow {
  id: number
  name: string
  section: string | null
  subjectName: string | null
  studentCount: number
  externalSource: string
}

interface GroupsListTableProps {
  groups: GroupRow[]
}

export const GroupsListTable = ({ groups }: GroupsListTableProps) => {
  const t = useT()
  return (
    <SectionCard
      title={t('csvImport.groupsList.title')}
      subtitle={t('csvImport.groupsList.subtitle')}
      titleIcon={<HiUserGroup aria-hidden />}
    >
      {groups.length === 0 ? (
        <EmptyState
          title={t('csvImport.groupsList.emptyTitle')}
          detail={t('csvImport.groupsList.emptyDetail')}
        />
      ) : (
        <TableShell compact>
          <thead>
            <tr>
              <th>{t('csvImport.groupsList.colSubject')}</th>
              <th>{t('csvImport.groupsList.colSection')}</th>
              <th>{t('csvImport.groupsList.colClass')}</th>
              <th>{t('csvImport.groupsList.colStudents')}</th>
              <th>{t('csvImport.groupsList.colSource')}</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <tr key={group.id}>
                <td>{group.subjectName ?? '—'}</td>
                <td>{group.section ?? '—'}</td>
                <td>{group.name}</td>
                <td>{group.studentCount}</td>
                <td>{group.externalSource}</td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </SectionCard>
  )
}
