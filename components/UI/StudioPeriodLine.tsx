import { getLocale, getTranslations } from 'next-intl/server'
import {
  deriveStudioPeriodDisplay,
  formatStudioPeriodDates,
  getStudioPeriod,
  type StudioPeriod,
} from '@/lib/studioPeriods'

type StudioPeriodLineProps = {
  /** Optional override for previews / tests. Defaults to getStudioPeriod(). */
  period?: StudioPeriod | null
}

export default async function StudioPeriodLine({
  period = getStudioPeriod(),
}: StudioPeriodLineProps) {
  const t = await getTranslations()
  const locale = await getLocale()
  const { displayState, slotsOpen, period: resolved } =
    deriveStudioPeriodDisplay(period)

  let text: string

  switch (displayState) {
    case 'none-scheduled':
      text = t('studioPeriodNone')
      break
    case 'full': {
      const dates = formatStudioPeriodDates(resolved!.dates, locale)
      text = t('studioPeriodFull', { dates })
      break
    }
    case 'one-left': {
      const dates = formatStudioPeriodDates(resolved!.dates, locale)
      text = t('studioPeriodOneLeft', {
        dates,
        slotCount: resolved!.slotCount,
      })
      break
    }
    case 'open':
    default: {
      const dates = formatStudioPeriodDates(resolved!.dates, locale)
      text = t('studioPeriodOpen', {
        dates,
        slotsOpen,
        slotCount: resolved!.slotCount,
      })
      break
    }
  }

  return <p className="text-body text-text-dark">{text}</p>
}
