import { Link } from '@/i18n/routing'
import { getLocale, getTranslations } from 'next-intl/server'
import TitleOrnament from '@/components/UI/TitleOrnament'
import StudioPeriodLine from '@/components/UI/StudioPeriodLine'
import NeighborhoodInquiryForm from '@/components/Neighborhood/InquiryForm'
import {
  ARCHIVE_PROOF_URL,
  ARTSPAN_PROOF_URL,
  COLOR_THEORY_URL,
  COMMISSION_LADDER_LARGE,
  COMMISSION_MEDIUM,
  COMMISSION_SIZES,
  formatUsd,
} from '@/lib/commissions'
import {
  deriveStudioPeriodDisplay,
  formatStudioPeriodDates,
  getStudioPeriod,
} from '@/lib/studioPeriods'

export type NeighborhoodPageShellProps = {
  inquiryEmail?: string
  /** Sanitized attribution from ?source= */
  source: string
}

function FaultDivider() {
  return (
    <div className="fault-line mb-8 max-w-md" aria-hidden>
      <span className="fault-line-heavy" />
      <span className="fault-line-light" />
    </div>
  )
}

export default async function NeighborhoodPageShell({
  inquiryEmail,
  source,
}: NeighborhoodPageShellProps) {
  const t = await getTranslations()
  const locale = await getLocale()
  const period = getStudioPeriod()
  const display = deriveStudioPeriodDisplay(period)
  const tripNumber = period?.tripNumber ?? 1

  let studioPeriodLabel: string
  switch (display.displayState) {
    case 'none-scheduled':
      studioPeriodLabel = t('studioPeriodNone')
      break
    case 'full':
      studioPeriodLabel = t('studioPeriodFull', {
        dates: formatStudioPeriodDates(period!.dates, locale),
      })
      break
    case 'one-left':
      studioPeriodLabel = t('studioPeriodOneLeft', {
        dates: formatStudioPeriodDates(period!.dates, locale),
        slotCount: period!.slotCount,
      })
      break
    default:
      studioPeriodLabel = t('studioPeriodOpen', {
        dates: formatStudioPeriodDates(period!.dates, locale),
        slotsOpen: display.slotsOpen,
        slotCount: period!.slotCount,
      })
  }

  return (
    <main className="neighborhood-page min-h-screen bg-surface-page px-6 pt-28 pb-24 l:px-12">
      <header className="neighborhood-hero max-w-3xl">
        <TitleOrnament className="mb-4" />
        <h1 className="font-display text-artwork-title text-text-primary">
          {t('commissionsHeroTitle')}
        </h1>
        <p className="mt-6 max-w-2xl text-body text-text-dark">
          {t('commissionsHeroLead')}
        </p>
        <div className="mt-8 max-w-2xl">
          <StudioPeriodLine />
        </div>
      </header>

      <section className="mt-16 max-w-3xl" aria-labelledby="how-heading">
        <FaultDivider />
        <p className="label-small-caps text-text-muted">
          {t('commissionsHowEyebrow')}
        </p>
        <h2
          id="how-heading"
          className="mt-2 font-display text-display-sm text-text-primary"
        >
          {t('commissionsHowTitle')}
        </h2>
        <ol className="mt-8 max-w-2xl space-y-6 text-body text-text-dark">
          <li>
            <span className="label-small-caps text-text-muted">
              {t('commissionsStepLabel', { n: 1 })}
            </span>
            <p className="mt-2">{t('commissionsStep1')}</p>
          </li>
          <li>
            <span className="label-small-caps text-text-muted">
              {t('commissionsStepLabel', { n: 2 })}
            </span>
            <p className="mt-2">{t('commissionsStep2')}</p>
          </li>
          <li>
            <span className="label-small-caps text-text-muted">
              {t('commissionsStepLabel', { n: 3 })}
            </span>
            <p className="mt-2">{t('commissionsStep3')}</p>
          </li>
        </ol>
      </section>

      <section className="mt-16 max-w-3xl" aria-labelledby="sizes-heading">
        <FaultDivider />
        <p className="label-small-caps text-text-muted">
          {t('commissionsSizesEyebrow')}
        </p>
        <h2
          id="sizes-heading"
          className="mt-2 font-display text-display-sm text-text-primary"
        >
          {t('commissionsSizesTitle')}
        </h2>
        <p className="mt-4 max-w-2xl text-body text-text-dark">
          {t('commissionsSizesIntro', { medium: COMMISSION_MEDIUM })}
        </p>
        <ul className="mt-8 grid max-w-3xl gap-10 l:grid-cols-2">
          {COMMISSION_SIZES.map((size) => (
            <li key={size.id}>
              <p className="text-body font-medium text-text-primary">
                {t('commissionsSizeLabel', {
                  cm: size.cm,
                  inches: size.inches,
                })}
              </p>
              <p className="mt-2 text-body text-text-dark">
                {formatUsd(size.priceUsd, {
                  approximate: size.priceIsApproximate,
                })}
                <span className="text-text-muted">
                  {' '}
                  {t('commissionsUsdNote')}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 max-w-3xl" aria-labelledby="ladder-heading">
        <FaultDivider />
        <p className="label-small-caps text-text-muted">
          {t('commissionsLadderEyebrow')}
        </p>
        <h2
          id="ladder-heading"
          className="mt-2 font-display text-display-sm text-text-primary"
        >
          {t('commissionsLadderTitle')}
        </h2>
        <p className="mt-4 max-w-2xl text-body text-text-dark">
          {t('commissionsLadderIntro')}
        </p>
        <ol className="mt-8 max-w-2xl space-y-3 text-body text-text-dark">
          {COMMISSION_LADDER_LARGE.map((rung) => {
            const isCurrent =
              rung.andAfter
                ? tripNumber >= rung.tripNumber
                : tripNumber === rung.tripNumber
            return (
              <li
                key={rung.tripNumber}
                className={
                  isCurrent ? 'font-medium text-text-primary' : undefined
                }
              >
                {rung.andAfter
                  ? t('commissionsLadderRungAfter', {
                      trip: rung.tripNumber,
                      price: formatUsd(rung.priceUsd),
                    })
                  : t('commissionsLadderRung', {
                      trip: rung.tripNumber,
                      price: formatUsd(rung.priceUsd),
                    })}
                {isCurrent ? (
                  <span className="text-text-muted">
                    {' '}
                    {t('commissionsLadderCurrent')}
                  </span>
                ) : null}
              </li>
            )
          })}
        </ol>
      </section>

      <section className="mt-16 max-w-3xl" aria-labelledby="modes-heading">
        <FaultDivider />
        <p className="label-small-caps text-text-muted">
          {t('commissionsModesEyebrow')}
        </p>
        <h2
          id="modes-heading"
          className="mt-2 font-display text-display-sm text-text-primary"
        >
          {t('commissionsModesTitle')}
        </h2>
        <ul className="mt-8 grid max-w-3xl gap-10 l:grid-cols-2">
          <li>
            <p className="text-body font-medium text-text-primary">
              {t('commissionsModeYoursTitle')}
            </p>
            <p className="mt-2 max-w-2xl text-body text-text-dark">
              {t('commissionsModeYoursBody')}
            </p>
          </li>
          <li>
            <p className="text-body font-medium text-text-primary">
              {t('commissionsModeFoundTitle')}
            </p>
            <p className="mt-2 max-w-2xl text-body text-text-dark">
              {t('commissionsModeFoundBody')}
            </p>
          </li>
          <li className="l:col-span-2">
            <p className="text-body font-medium text-text-primary">
              {t('commissionsModeTakenTitle')}
            </p>
            <p className="mt-2 max-w-2xl text-body text-text-dark">
              {t('commissionsModeTakenBody')}
            </p>
          </li>
        </ul>
      </section>

      <section className="mt-16 max-w-3xl" aria-labelledby="sky-heading">
        <FaultDivider />
        <p className="label-small-caps text-text-muted">
          {t('commissionsSkyEyebrow')}
        </p>
        <h2
          id="sky-heading"
          className="mt-2 font-display text-display-sm text-text-primary"
        >
          {t('commissionsSkyTitle')}
        </h2>
        <div className="mt-4 max-w-2xl space-y-4 text-body text-text-dark">
          <p>{t('commissionsSkyBody1')}</p>
          <p>
            {t.rich('commissionsSkyBody2', {
              roomLink: (chunks) => (
                <a
                  href={COLOR_THEORY_URL}
                  className="home-cta inline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
          <p>{t('commissionsSkyBody3')}</p>
        </div>
      </section>

      <section className="mt-16 max-w-3xl" aria-labelledby="place-heading">
        <FaultDivider />
        <h2
          id="place-heading"
          className="font-display text-display-sm text-text-primary"
        >
          {t('commissionsPlacementTitle')}
        </h2>
        <p className="mt-4 max-w-2xl text-body text-text-dark">
          {t('commissionsPlacementBody')}
        </p>
      </section>

      <section className="mt-16 max-w-3xl" aria-labelledby="work-heading">
        <FaultDivider />
        <h2
          id="work-heading"
          className="font-display text-display-sm text-text-primary"
        >
          {t('commissionsWorkTitle')}
        </h2>
        <p className="mt-4 max-w-2xl text-body text-text-dark">
          {t('commissionsWorkBody')}
        </p>
      </section>

      <section className="mt-16 max-w-3xl" aria-labelledby="proof-heading">
        <FaultDivider />
        <p className="label-small-caps text-text-muted">
          {t('commissionsProofEyebrow')}
        </p>
        <h2
          id="proof-heading"
          className="mt-2 font-display text-display-sm text-text-primary"
        >
          {t('commissionsProofTitle')}
        </h2>
        <ul className="mt-8 max-w-2xl space-y-4 text-body text-text-dark">
          <li>
            {t.rich('commissionsProofArtspan', {
              link: (chunks) => (
                <a
                  href={ARTSPAN_PROOF_URL}
                  className="home-cta inline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {chunks}
                </a>
              ),
            })}
          </li>
          <li>{t('commissionsProofDesigner')}</li>
          <li>
            {t.rich('commissionsProofArchive', {
              link: (chunks) => (
                <a
                  href={ARCHIVE_PROOF_URL}
                  className="home-cta inline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {chunks}
                </a>
              ),
            })}
          </li>
        </ul>
      </section>

      <section
        className="neighborhood-inquiry-section mt-20 max-w-2xl"
        aria-labelledby="inquiry-heading"
        id="inquire"
      >
        <FaultDivider />
        <p className="label-small-caps text-text-muted">
          {t('commissionsInquireEyebrow')}
        </p>
        <h2
          id="inquiry-heading"
          className="mt-2 font-display text-display-sm text-text-primary"
        >
          {t('commissionsInquireTitle')}
        </h2>
        <p className="mt-4 text-body text-text-dark">
          {t('commissionsInquireIntro')}
        </p>
        <div className="mt-8">
          <NeighborhoodInquiryForm
            inquiryEmail={inquiryEmail}
            ctaLabel={t('commissionsFormSubmit')}
            source={source}
            studioPeriodLabel={studioPeriodLabel}
            labels={{
              name: t('commissionsFormName'),
              email: t('commissionsFormEmail'),
              place: t('commissionsFormPlace'),
              mode: t('commissionsFormMode'),
              modeYours: t('commissionsFormModeYours'),
              modeFound: t('commissionsFormModeFound'),
              modeTaken: t('commissionsFormModeTaken'),
              size: t('commissionsFormSize'),
              sizeLarge: t('commissionsFormSizeLarge'),
              sizeSmall: t('commissionsFormSizeSmall'),
              sizeUnsure: t('commissionsFormSizeUnsure'),
              note: t('commissionsFormNote'),
              submit: t('commissionsFormSubmit'),
              mailtoHint: t('commissionsFormMailtoHint'),
              noEmailHint: t('commissionsFormNoEmailHint'),
              clipboardCopied: t('commissionsFormClipboardCopied'),
            }}
          />
        </div>
      </section>

      <div className="mt-16 flex flex-wrap gap-6">
        <Link href="/" className="home-cta">
          → {t('exploreCollection')}
        </Link>
        <Link href="/series/mediums-of-perception" className="home-cta">
          → {t('mediumsOfPerception')}
        </Link>
      </div>
    </main>
  )
}
