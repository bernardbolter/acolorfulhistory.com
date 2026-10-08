/**
 * Commission product data — static, never in Payload.
 * Prices, sizes, ladder (large only), and mode definitions for /commissions.
 */

export type CommissionSizeId = 'large' | 'small'

export type CommissionModeId = 'yours' | 'found' | 'taken'

export type CommissionSize = {
  id: CommissionSizeId
  /** Short edge in centimetres (square). */
  cm: number
  /** Short edge in inches (square). */
  inches: number
  /** USD. Small is approximate (~$450); large follows the trip ladder. */
  priceUsd: number
  priceIsApproximate: boolean
}

/** Large-size ladder only — counted in studio trips. Small-size ladder undecided. */
export type LadderRung = {
  /** Trip number; trip 4 means trip 4 and after. */
  tripNumber: number
  priceUsd: number
  /** True when this rung covers trip N and every later trip. */
  andAfter?: boolean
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
    id: 'large',
    cm: 80,
    inches: 30,
    priceUsd: 800,
    priceIsApproximate: false,
  },
  {
    id: 'small',
    cm: 50,
    inches: 20,
    priceUsd: 450,
    priceIsApproximate: true,
  },
] as const

export const COMMISSION_LADDER_LARGE: readonly LadderRung[] = [
  { tripNumber: 1, priceUsd: 800 },
  { tripNumber: 2, priceUsd: 1100 },
  { tripNumber: 3, priceUsd: 1400 },
  { tripNumber: 4, priceUsd: 1800, andAfter: true },
] as const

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

/** Large-size USD for a given trip number (trip 4+ → $1,800). */
export function ladderPriceForTrip(tripNumber: number): number {
  if (tripNumber <= 1) return 800
  if (tripNumber === 2) return 1100
  if (tripNumber === 3) return 1400
  return 1800
}

export function formatUsd(
  amount: number,
  options?: { approximate?: boolean }
): string {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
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
