import accents from '@/lib/painting-accents.json'

/** `$paint-mid-grey` — fallback year-label colour when a painting has no entry. */
const FALLBACK_ACCENT = '#B8B8BC'
/** `$paint-sky-warm` — fallback page colour from Section 21.2. */
const FALLBACK_PAGE = '#A8D6E8'

export type PaintingAccentPoint = [number, number]

export type PaintingAccent = {
  accent: string
  page: string
  shapeHex: string | null
  shape: PaintingAccentPoint[] | null
  review: boolean
  locked: boolean
  hasEntry: boolean
}

type PaintingAccentRecord = {
  accent?: string
  page?: string
  shapeHex?: string | null
  shape?: number[][] | null
  review?: boolean
  locked?: boolean
}

const FALLBACK: PaintingAccent = {
  accent: FALLBACK_ACCENT,
  page: FALLBACK_PAGE,
  shapeHex: null,
  shape: null,
  review: false,
  locked: false,
  hasEntry: false,
}

function asHex(value: unknown): string | undefined {
  return typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value) ? value : undefined
}

function asShape(value: unknown): PaintingAccentPoint[] | undefined {
  if (!Array.isArray(value) || value.length < 3) return undefined
  const points: PaintingAccentPoint[] = []
  for (const entry of value) {
    if (!Array.isArray(entry) || entry.length < 2) return undefined
    const x = entry[0]
    const y = entry[1]
    if (typeof x !== 'number' || typeof y !== 'number') return undefined
    points.push([x, y])
  }
  return points
}

/** Server-side lookup. Always returns a usable entry; never throws. */
export function getPaintingAccent(slug: string): PaintingAccent {
  const record = (accents as Record<string, PaintingAccentRecord>)[slug]
  if (!record) return FALLBACK

  const accent = asHex(record.accent)
  const page = asHex(record.page)
  if (!accent || !page) return FALLBACK

  return {
    accent,
    page,
    shapeHex: asHex(record.shapeHex) ?? null,
    shape: asShape(record.shape) ?? null,
    review: Boolean(record.review),
    locked: Boolean(record.locked),
    hasEntry: true,
  }
}
