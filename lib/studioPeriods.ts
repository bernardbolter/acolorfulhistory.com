/**
 * Studio periods — static stand-in for a future Payload global.
 *
 * `getStudioPeriod()` keeps the same signature a CMS fetch would expose, so
 * moving this into Payload later is an implementation swap with no call-site
 * change. Prices live only here — never in Payload.
 */

export type StudioPeriodStatus = 'open' | 'full' | 'none-scheduled'

export type StudioPeriodTiers = {
  /** 80 cm / 30 in square — USD, trip-ladder large. */
  large: number
  /** 50 cm / 20 in square — USD. Small-tier ladder beyond trip 1 is unspecified. */
  small: number
}

/** Calendar window — format for display with Intl, never hand-typed month names. */
export type StudioPeriodWindow = {
  year: number
  /** 1–12 */
  month: number
  /** Optional end month in the same year (inclusive range). */
  endMonth?: number
}

export type StudioPeriod = {
  dates: StudioPeriodWindow
  city: string
  slotCount: number
  slotsTaken: number
  currentPriceByTier: StudioPeriodTiers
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
 * status `'none-scheduled'` keeps the other fields but the line renders the
 * calm none-scheduled sentence (most newsletter issues have no open slots).
 */
const NEXT_STUDIO_PERIOD: StudioPeriod | null = {
  city: 'San Francisco',
  dates: { year: 2027, month: 3 },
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

/**
 * Locale-aware date label via Intl.DateTimeFormat (no hand-typed month names).
 * Examples: en → "March 2027", de → "März 2027"; with endMonth → "March–May 2027".
 */
export function formatStudioPeriodDates(
  window: StudioPeriodWindow,
  locale: string
): string {
  const start = new Date(Date.UTC(window.year, window.month - 1, 1))
  const hasRange =
    typeof window.endMonth === 'number' &&
    window.endMonth !== window.month &&
    window.endMonth >= 1 &&
    window.endMonth <= 12

  if (!hasRange) {
    return new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(start)
  }

  const end = new Date(Date.UTC(window.year, window.endMonth! - 1, 1))
  const monthFmt = new Intl.DateTimeFormat(locale, {
    month: 'long',
    timeZone: 'UTC',
  })
  const yearFmt = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    timeZone: 'UTC',
  })
  return `${monthFmt.format(start)}–${monthFmt.format(end)} ${yearFmt.format(start)}`
}
