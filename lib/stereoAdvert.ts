import { payloadFindDocs } from '@/lib/payload'
import { mapPayloadArtworkForList } from '@/lib/mappers/artworkFromPayload'
import { getPayloadConfig } from '@/lib/payload'
import { buildSiteSeriesWhereParams } from '@/lib/siteSeries'
import type { PayloadArtworkDocument } from '@/types/payload'
import type { Artwork } from '@/types/artwork'

export type StereoPanel = {
  slug: string
  title: string
  src: string
  aspectRatio: number
}

const POSITIONS = ['I', 'II', 'III'] as const

function positionOf(doc: PayloadArtworkDocument): string {
  return doc.ach?.mop?.triptychPosition || doc.triptychPosition || ''
}

function seriesOf(doc: PayloadArtworkDocument): string {
  if (doc.seriesSlug) return doc.seriesSlug
  if (doc.series && typeof doc.series === 'object' && 'slug' in doc.series) {
    return String(doc.series.slug || '')
  }
  return ''
}

function toPanel(doc: PayloadArtworkDocument, locale: string): StereoPanel | null {
  const artwork = mapPayloadArtworkForList(
    doc,
    locale,
    getPayloadConfig().baseUrl
  )
  const src = artwork.primaryImageUrl || ''
  if (!src) return null
  return {
    slug: artwork.slug,
    title: artwork.title,
    src,
    aspectRatio:
      typeof artwork.aspectRatio === 'number' && artwork.aspectRatio > 0
        ? artwork.aspectRatio
        : 1,
  }
}

function completeSet(
  docs: PayloadArtworkDocument[],
  locale: string
): StereoPanel[] | null {
  const panels: StereoPanel[] = []
  for (const position of POSITIONS) {
    const doc = docs.find((item) => positionOf(item) === position)
    const panel = doc ? toPanel(doc, locale) : null
    if (!panel) return null
    panels.push(panel)
  }
  return panels
}

function isBerlin(doc: PayloadArtworkDocument): boolean {
  return (doc.city || '').trim().toLowerCase() === 'berlin'
}

/**
 * Berlin triptych when panels I–III are all present. Until then, the war
 * triptych, picked by series and position. The live war panels are published
 * under mediums-of-perception; mediums-of-war is preferred when it holds them.
 */
export async function getStereoAdvertPanels(
  locale: string
): Promise<StereoPanel[] | null> {
  const docs = await payloadFindDocs<PayloadArtworkDocument>('artworks', {
    locale,
    searchParams: {
      ...buildSiteSeriesWhereParams(),
      depth: 1,
      limit: 40,
      'where[ach.mop.triptychPosition][exists]': true,
    },
    silent: true,
  })

  const berlin = docs.filter(
    (doc) => seriesOf(doc) === 'mediums-of-perception' && isBerlin(doc)
  )
  const berlinPanels = completeSet(berlin, locale)
  if (berlinPanels) return berlinPanels

  const war = docs.filter((doc) => seriesOf(doc) === 'mediums-of-war')
  const warPanels = completeSet(war, locale)
  if (warPanels) return warPanels

  const positioned = docs.filter(
    (doc) => seriesOf(doc) === 'mediums-of-perception' && !isBerlin(doc)
  )
  return completeSet(positioned, locale)
}

const FRAME_HINTS = [
  /powell/i,
  /cliff-house-1863|cliff house 1863/i,
  /kottbusser|kotbusser|görlitzer|gorlitzer/i,
  /reichstag/i,
  /brandenburger|brandenburg/i,
]

function imageOf(artwork: Artwork): string {
  return (
    artwork.primaryImageUrl ||
    artwork.artworkFields.artworkImage?.mediaItemUrl ||
    ''
  )
}

/** Five real paintings for the Small Histories frames, until the photograph exists. */
export function pickSmallHistoryFrames(artworks: Artwork[]): StereoPanel[] {
  const withImage = artworks.filter((artwork) => imageOf(artwork))
  const picked: Artwork[] = []
  for (const hint of FRAME_HINTS) {
    const match = withImage.find(
      (artwork) =>
        !picked.includes(artwork) &&
        (hint.test(artwork.slug) || hint.test(artwork.title))
    )
    if (match) picked.push(match)
  }
  for (const artwork of withImage) {
    if (picked.length >= 5) break
    if (!picked.includes(artwork)) picked.push(artwork)
  }
  return picked.slice(0, 5).map((artwork) => ({
    slug: artwork.slug,
    title: artwork.title,
    src: imageOf(artwork),
    aspectRatio:
      typeof artwork.aspectRatio === 'number' && artwork.aspectRatio > 0
        ? artwork.aspectRatio
        : 1,
  }))
}
