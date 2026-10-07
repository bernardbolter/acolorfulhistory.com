import { getTranslations } from 'next-intl/server'
import {
  deriveStudioPeriodDisplay,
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
  const { displayState, slotsOpen, period: resolved } =
    deriveStudioPeriodDisplay(period)

  let text: string

  switch (displayState) {
    case 'none-scheduled':
      text = t('studioPeriodNone')
      break
    case 'full':
      text = t('studioPeriodFull', { dates: resolved!.dates })
      break
    case 'one-left':
      text = t('studioPeriodOneLeft', {
        dates: resolved!.dates,
        slotCount: resolved!.slotCount,
      })
      break
    case 'open':
    default:
      text = t('studioPeriodOpen', {
        dates: resolved!.dates,
        slotsOpen,
        slotCount: resolved!.slotCount,
      })
      break
  }

  return <p className="text-body text-text-dark">{text}</p>
}
