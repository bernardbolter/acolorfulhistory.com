/**
 * Commission product data — static, never in Payload.
 * Prices are EUR. A square costs its side in centimetres times ten.
 * 50×100 cm is the fixed exception (€700), not 50×10.
 */

export type CommissionSizeId = 'small' | 'wide' | 'large'

export type CommissionModeId = 'yours' | 'found' | 'taken'

export type CommissionSize = {
  id: CommissionSizeId
  widthCm: number
  heightCm: number
  widthInches: number
  heightInches: number
  /** EUR. */
  priceEur: number
  priceIsApproximate: boolean
}

/** Published size prices. Trip number does not change them. */
export type LadderRung = {
  id: CommissionSizeId
  widthCm: number
  heightCm: number
  priceEur: number
}

export type CommissionMode = {
  id: CommissionModeId
  /** Always open, or only while a city cycle is active (Found). */
  availability: 'always' | 'city-cycle'
  /** Taken is limited to these cities. */
  cities?: readonly string[]
}

export const COMMISSION_MEDIUM = 'Acrylic photo transfer on canvas'

export const COMMISSION_SIZES: readonly CommissionSize[] = [
  {
    id: 'small',
    widthCm: 50,
    heightCm: 50,
    widthInches: 20,
    heightInches: 20,
    priceEur: 500,
    priceIsApproximate: false,
  },
  {
    id: 'wide',
    widthCm: 50,
    heightCm: 100,
    widthInches: 20,
    heightInches: 39,
    priceEur: 700,
    priceIsApproximate: false,
  },
  {
    id: 'large',
    widthCm: 80,
    heightCm: 80,
    widthInches: 30,
    heightInches: 30,
    priceEur: 800,
    priceIsApproximate: false,
  },
] as const

export const COMMISSION_LADDER_LARGE: readonly LadderRung[] =
  COMMISSION_SIZES.map(({ id, widthCm, heightCm, priceEur }) => ({
    id,
    widthCm,
    heightCm,
    priceEur,
  }))

export const COMMISSION_MODES: readonly CommissionMode[] = [
  { id: 'yours', availability: 'always' },
  { id: 'found', availability: 'city-cycle' },
  {
    id: 'taken',
    availability: 'always',
    cities: ['San Francisco', 'Berlin'],
  },
] as const

export const COLOR_THEORY_URL = 'https://bernardbolter.com/color-theory'
export const ARTSPAN_PROOF_URL =
  'https://bernardbolter.com/events/artspan-selections-2017-heron-arts'
export const ARCHIVE_PROOF_URL = 'https://bernardbolter.com'

/** Large size is €800 on every trip. The trip number no longer changes the price. */
export function ladderPriceForTrip(tripNumber: number): number {
  void tripNumber
  return 800
}

export function formatEur(
  amount: number,
  locale: string,
  options?: { approximate?: boolean }
): string {
  const formatted = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount)
  return options?.approximate ? `~${formatted}` : formatted
}

/** Allow letters, digits, hyphen, underscore; max 64 (fits artwork-{slug}). Otherwise "direct". */
export function sanitizeCommissionSource(raw: unknown): string {
  if (typeof raw !== 'string') return 'direct'
  const trimmed = raw.trim()
  if (trimmed.length === 0 || trimmed.length > 64) return 'direct'
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) return 'direct'
  return trimmed
}
