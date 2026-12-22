import type { Artwork } from '@/types/artwork'

const YEAR = '(?:1[0-9]{3}|20[0-2][0-9])'
const TRAILING_YEARS = new RegExp(
  `(?:\\s*[.·]\\s*|\\s+)(${YEAR}(?:\\s*[-–—]\\s*${YEAR})*)\\s*$`
)
const INK_DARK = '#1A1A1A'
const INK_LIGHT = '#F4F2EE'

function structuredYear(artwork: Artwork): number | undefined {
  const fromSource = artwork.ach?.source?.approximateDateYear
  if (typeof fromSource === 'number' && fromSource > 0) return fromSource
  return undefined
}

/** Trailing year phrase as the title writes it, including ranges. */
export function titleYearPhrase(title: string | undefined): string | null {
  if (!title) return null
  const match = title.match(TRAILING_YEARS)
  return match?.[1]?.trim() || null
}

/**
 * Year the list card and hero caption show.
 * Title years win when they disagree with the structured photo year.
 * No year in the title and no historical year currently shown: no label.
 */
export function listCardYearLabel(artwork: Artwork): string | null {
  const phrase = titleYearPhrase(artwork.title)
  const structured = structuredYear(artwork)

  if (phrase) return phrase

  if (typeof structured === 'number') return String(structured)

  const fromSlug = artwork.slug?.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/)
  if (fromSlug) return fromSlug[1]

  return null
}

/** Card title with a trailing year phrase removed. Data is unchanged. */
export function listCardTitle(artwork: Artwork): string {
  const title = artwork.title || ''
  const phrase = titleYearPhrase(title)
  const label = listCardYearLabel(artwork)
  if (!phrase || !label) return title
  if (phrase.replace(/\s+/g, '') !== label.replace(/\s+/g, '') && phrase !== label) {
    return title
  }
  return title.replace(TRAILING_YEARS, '').trim()
}

function channel(hex: string, index: number): number {
  return parseInt(hex.slice(index, index + 2), 16) / 255
}

/** WCAG 2 relative luminance: linearize each sRGB channel, then weight. */
function luminance(hex: string): number {
  const linear = (value: number) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  return (
    0.2126 * linear(channel(hex, 1)) +
    0.7152 * linear(channel(hex, 3)) +
    0.0722 * linear(channel(hex, 5))
  )
}

function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a)
  const l2 = luminance(b)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

/** `#1A1A1A` or `#F4F2EE`, whichever has more contrast on the accent. */
export function inkOnAccent(accent: string): string {
  if (!/^#[0-9A-Fa-f]{6}$/.test(accent)) return INK_DARK
  return contrastRatio(accent, INK_DARK) >= contrastRatio(accent, INK_LIGHT)
    ? INK_DARK
    : INK_LIGHT
}
