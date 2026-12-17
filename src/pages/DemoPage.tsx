import { useMemo, useState } from 'react'
import { HiArrowUturnLeft, HiCheckBadge, HiDocumentText, HiSquares2X2 } from 'react-icons/hi2'
import { Link } from 'react-router-dom'
import { ScholarDiWordmark, ScholarFiWordmark } from '../components/BrandLogos'
import { ExecutiveHero, KpiStrip, SectionCard } from '../components/ui/executive'
import { getCanonicalCopy, type SubmissionStatusKey } from '../i18n'
import { useLocale, useT } from '../i18n/LocaleContext'

/** Epic 6 static demo dashboard (no API). */
export function DemoPage() {
  const t = useT()
  const { locale } = useLocale()
  const canonical = getCanonicalCopy(locale)
  const [selectedStatus, setSelectedStatus] = useState<SubmissionStatusKey>('pending')

  const statusEntries = useMemo(
    () => Object.entries(canonical.statusLabels) as [SubmissionStatusKey, string][],
    [canonical.statusLabels]
  )

  const selectedLabel = canonical.statusLabels[selectedStatus]
  const selectedHint = canonical.statusHints[selectedStatus]
  const selectedIcon = canonical.statusIcons[selectedStatus]

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-6" aria-label={t('demo.mainAria')}>
      <ExecutiveHero
        eyebrow={t('demo.eyebrow')}
        title={t('demo.title')}
        subtitle={canonical.governanceTitle}
        leadingIcon={<ScholarFiWordmark className="h-10 w-auto max-w-[220px]" />}
        actions={
          <>
            <Link to="/" className="btn btn-outline btn-sm gap-1">
              <HiArrowUturnLeft className="h-4 w-4" aria-hidden />
              {t('demo.backToApp')}
            </Link>
            <span className="badge badge-outline gap-2 px-2 py-1">
              <ScholarDiWordmark className="h-5 w-auto max-w-[100px] object-contain" />
              <span className="inline-flex items-center gap-1">
                <HiSquares2X2 className="h-3.5 w-3.5" aria-hidden />
                {t('demo.sandbox')}
              </span>
            </span>
          </>
        }
      />
      <KpiStrip
        items={[
          { label: t('demo.kpiStates'), value: '5', hint: t('demo.kpiStatesHint') },
          { label: t('demo.kpiRoles'), value: '4', hint: t('demo.kpiRolesHint') },
          {
            label: t('demo.kpiExperience'),
            value: t('demo.kpiExperienceValue'),
            hint: t('demo.kpiExperienceHint'),
          },
        ]}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <SectionCard
          title={t('demo.catalogTitle')}
          subtitle={canonical.governanceHint}
          titleIcon={<HiSquares2X2 aria-hidden />}
        >
          <div className="mt-2 grid gap-2 sm:grid-cols-2" aria-label={t('demo.statesAria')}>
            {statusEntries.map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`btn h-auto justify-start whitespace-normal py-2 text-left ${
                  selectedStatus === key ? 'btn-primary' : 'btn-outline'
                }`}
                onClick={() => setSelectedStatus(key)}
                aria-pressed={selectedStatus === key}
              >
                <span aria-hidden="true">{canonical.statusIcons[key]}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title={t('demo.detailTitle')}
          subtitle={t('demo.detailSubtitle')}
          titleIcon={<HiDocumentText aria-hidden />}
        >
          <article className="mt-2 space-y-3 rounded-box border border-base-300 bg-base-200 p-4" aria-live="polite">
            <p className="text-xs text-base-content/60">{t('demo.sampleId')}</p>
            <h3 className="text-base font-semibold">{t('demo.sampleTitle')}</h3>
            <div className="flex items-center gap-2">
              <span className="text-lg" aria-hidden="true">
                {selectedIcon}
              </span>
              <strong>{selectedLabel}</strong>
            </div>
            <p className="text-sm text-base-content/80">{selectedHint}</p>
            <p className="text-xs text-base-content/60">{t('demo.sampleLastAction')}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" className="btn btn-primary btn-sm">
                {t('demo.viewHistory')}
              </button>
              <button type="button" className="btn btn-outline btn-sm">
                {t('demo.backToQueue')}
              </button>
            </div>
          </article>
        </SectionCard>
      </div>

      <SectionCard
        title={t('demo.readinessTitle')}
        subtitle={t('demo.readinessSubtitle')}
        titleIcon={<HiCheckBadge aria-hidden />}
      >
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-base-content/90">
          <li>{t('demo.readinessFocus')}</li>
          <li>{t('demo.readinessStatus')}</li>
          <li>{t('demo.readinessNav')}</li>
        </ul>
      </SectionCard>
    </main>
  )
}
