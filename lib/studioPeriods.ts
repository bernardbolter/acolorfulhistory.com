/**
 * Studio periods — static stand-in for a future Payload global.
 *
 * `getStudioPeriod()` keeps the same signature a CMS fetch would expose, so
 * moving this into Payload later is an implementation swap with no call-site
 * change. Prices live only here — never in Payload.
 */

export type StudioPeriodStatus = 'open' | 'full' | 'none-scheduled'

export type StudioPeriodTier = {
  /** 80 cm / 30 in square — USD, trip-ladder large. */
  large: number
  /** 50 cm / 20 in square — USD. Small-tier ladder beyond trip 1 is unspecified. */
  small: number
}

export type StudioPeriod = {
  /** Human-readable window, e.g. "March 2027". */
  dates: string
  city: string
  slotCount: number
  slotsTaken: number
  currentPriceByTier: StudioPeriodTier
  status: StudioPeriodStatus
  /** Rung of the published trip ladder (trip 1 = $800 large). */
  tripNumber: number
}

export type StudioPeriodDisplayState =
  | 'open'
  | 'one-left'
  | 'full'
  | 'none-scheduled'

export type StudioPeriodDisplay = {
  period: StudioPeriod | null
  slotsOpen: number
  displayState: StudioPeriodDisplayState
}

/**
 * Next scheduled period. Edit these fields when the trip changes.
 * Set `NEXT_STUDIO_PERIOD` to `null` (or status `'none-scheduled'`) when most
 * newsletter issues have no open slots — the line must render that honestly.
 */
const NEXT_STUDIO_PERIOD: StudioPeriod | null = {
  city: 'San Francisco',
  dates: 'March 2027',
  slotCount: 6,
  slotsTaken: 0,
  tripNumber: 1,
  status: 'open',
  currentPriceByTier: {
    large: 800,
    small: 450,
  },
}

/** Same signature a Payload global fetch would keep. */
export function getStudioPeriod(): StudioPeriod | null {
  return NEXT_STUDIO_PERIOD
}

/** Pure — derives slotsOpen and the visitor-facing display state. */
export function deriveStudioPeriodDisplay(
  period: StudioPeriod | null
): StudioPeriodDisplay {
  if (!period || period.status === 'none-scheduled') {
    return {
      period: period ?? null,
      slotsOpen: 0,
      displayState: 'none-scheduled',
    }
  }

  const slotsOpen = Math.max(0, period.slotCount - period.slotsTaken)

  if (period.status === 'full' || slotsOpen === 0) {
    return { period, slotsOpen: 0, displayState: 'full' }
  }

  if (slotsOpen === 1) {
    return { period, slotsOpen: 1, displayState: 'one-left' }
  }

  return { period, slotsOpen, displayState: 'open' }
}
