import { resolveHeroDevFallbackSlug } from '@/lib/heroFields'
import { mapPayloadArtworkForList } from '@/lib/mappers/artworkFromPayload'
import {
  artworkMatchesAvailabilityFilter,
  getUnifiedAvailabilityFromDoc,
  type UnifiedAvailability,
} from '@/lib/unifiedAvailability'
import { getPayloadConfig, payloadFetch } from '@/lib/payload'
import { normalizeLocale } from '@/lib/mappers/richText'
import {
  buildSiteSeriesWhereParams,
  isSiteSeriesSlug,
  SITE_SERIES_SLUGS,
} from '@/lib/siteSeries'
import { cache } from 'react'
import type { Artwork } from '@/types/artwork'
import { countryForCity } from '@/lib/places'
import { orderHomePaintings } from '@/lib/homeListOrder'
import type { PayloadArtworkDocument, PayloadSeriesDocument } from '@/types/payload'

export type HomepageSort = 'random' | 'recent' | 'chronological'

export interface HomepageFilters {
  sort?: HomepageSort
  series?: string
  city?: string
  /** Decade start year, e.g. "1890" for the 1890s. */
  decade?: string
  availability?: UnifiedAvailability
  /** ISO country code, e.g. "de". */
  country?: string
}

export interface HomepageFacets {
  series: { slug: string; name: string }[]
  cities: string[]
  decades: string[]
  availability: UnifiedAvailability[]
}

/** depth=1 populates primaryImage.url + series.name; depth=2 pulls ~10× more nested data. */
const LIST_FETCH_DEPTH = 1

export function parseHomepageFilters(
  searchParams: Record<string, string | string[] | undefined>
): HomepageFilters {
  const pick = (key: string) => {
    const value = searchParams[key]
    return typeof value === 'string' && value.trim() ? value.trim() : undefined
  }

  const sort = pick('sort')
  const availability = pick('availability')

  return {
    sort:
      sort === 'chronological'
        ? 'chronological'
        : sort === 'recent'
          ? 'recent'
          : 'random',
    series: pick('series'),
    city: pick('city'),
    decade: pick('decade'),
    country: pick('country')?.toLowerCase(),
    availability:
      availability === 'available' ||
      availability === 'sold' ||
      availability === 'not-for-sale' ||
      availability === 'on-loan' ||
      availability === 'prints-only'
        ? availability
        : undefined,
  }
}

/** True when no sort/filter controls are active — hero draw is allowed. */
export function isDefaultHomepageView(filters: HomepageFilters): boolean {
  const sort = filters.sort ?? 'random'
  return (
    sort === 'random' &&
    !filters.series &&
    !filters.city &&
    !filters.decade &&
    !filters.availability &&
    !filters.country
  )
}

/** Any list filter or a non-default sort. Interludes hide while this is true. */
export function homepageFiltersActive(filters: HomepageFilters): boolean {
  return !isDefaultHomepageView(filters)
}

function shuffleArtworks(artworks: Artwork[]): Artwork[] {
  const copy = [...artworks]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Trim + lowercase key for case-insensitive city matching. Does not alter stored data. */
export function cityFacetKey(city: string): string {
  return city.trim().toLowerCase()
}

function artworkCity(artwork: Artwork): string {
  return artwork.artworkFields?.city ?? ''
}

function artworkMatchesCityFilter(artwork: Artwork, cityFilter: string): boolean {
  const city = artworkCity(artwork)
  if (!city.trim()) return false
  return cityFacetKey(city) === cityFacetKey(cityFilter)
}

/**
 * Collapse case/whitespace variants of the same city. Display label is the
 * most frequent spelling (ties: first seen after localeCompare of keys).
 */
function collapseCityLabels(rawCities: string[]): string[] {
  type Bucket = { counts: Map<string, number>; total: number }
  const byKey = new Map<string, Bucket>()

  for (const raw of rawCities) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    const key = cityFacetKey(trimmed)
    let bucket = byKey.get(key)
    if (!bucket) {
      bucket = { counts: new Map(), total: 0 }
      byKey.set(key, bucket)
    }
    bucket.counts.set(trimmed, (bucket.counts.get(trimmed) ?? 0) + 1)
    bucket.total += 1
  }

  const labels: string[] = []
  for (const bucket of byKey.values()) {
    let best = ''
    let bestCount = -1
    for (const [spelling, count] of bucket.counts) {
      if (count > bestCount || (count === bestCount && spelling.localeCompare(best) < 0)) {
        best = spelling
        bestCount = count
      }
    }
    labels.push(best)
  }

  return labels.sort((a, b) => a.localeCompare(b))
}

function buildServerSearchParams(filters: HomepageFilters): Record<string, string> {
  const params: Record<string, string> = {
    ...buildSiteSeriesWhereParams(
      filters.series && isSiteSeriesSlug(filters.series) ? filters.series : undefined
    ),
    sort: filters.sort === 'chronological' ? 'yearCreated' : '-createdAt',
    limit: '500',
  }

  // City is filtered client-side (case-insensitive). Payload `equals` is
  // case-sensitive and would miss alternate spellings of the same city.

  if (filters.decade) {
    const decadeStart = Number.parseInt(filters.decade, 10)
    if (!Number.isNaN(decadeStart)) {
      params['where[yearCreated][greater_than_equal]'] = String(decadeStart)
      params['where[yearCreated][less_than_equal]'] = String(decadeStart + 9)
    }
  }

  return params
}

async function fetchPublishedArtworkDocs(
  locale: string,
  searchParams: Record<string, string>,
  options?: { silent?: boolean; depth?: number }
): Promise<PayloadArtworkDocument[]> {
  const response = await payloadFetch<{ docs?: PayloadArtworkDocument[] }>(
    '/api/artworks',
    {
      locale: normalizeLocale(locale),
      searchParams: {
        depth: options?.depth ?? LIST_FETCH_DEPTH,
        ...searchParams,
      },
      noStore: true,
      silent: options?.silent,
    }
  )

  return response?.docs ?? []
}

function mapListDocs(docs: PayloadArtworkDocument[], locale: string): Artwork[] {
  const baseUrl = getPayloadConfig().baseUrl
  return docs.map((doc) => mapPayloadArtworkForList(doc, locale, baseUrl))
}

export async function getHomepageArtworks(
  locale: string,
  filters: HomepageFilters = { sort: 'random' }
): Promise<Artwork[]> {
  const docs = await fetchPublishedArtworkDocs(
    locale,
    buildServerSearchParams(filters)
  )

  let artworks = mapListDocs(docs, locale)

  if (filters.city) {
    artworks = artworks.filter((artwork) =>
      artworkMatchesCityFilter(artwork, filters.city!)
    )
  }

  if (filters.availability) {
    artworks = artworks.filter((artwork) =>
      artworkMatchesAvailabilityFilter(artwork, filters.availability!)
    )
  }

  if (filters.country) {
    artworks = artworks.filter(
      (artwork) => countryForCity(artwork.artworkFields?.city ?? '') === filters.country
    )
  }

  if ((filters.sort ?? 'random') === 'random') {
    artworks = shuffleArtworks(artworks)
  }

  return artworks
}

function buildFacetsFromDocs(
  docs: PayloadArtworkDocument[],
  seriesNames: Map<string, string>
): HomepageFacets {
  const seriesSlugs = new Set<string>()
  const rawCities: string[] = []
  const decades = new Set<string>()
  const availability = new Set<UnifiedAvailability>()

  for (const doc of docs) {
    if (doc.seriesSlug) seriesSlugs.add(doc.seriesSlug)
    if (doc.city) rawCities.push(doc.city)
    const year = doc.yearCreated ?? doc.year
    if (year) {
      decades.add(String(Math.floor(year / 10) * 10))
    }
    availability.add(getUnifiedAvailabilityFromDoc(doc))
  }

  const series = [...seriesSlugs]
    .map((slug) => ({
      slug,
      name: seriesNames.get(slug) ?? slug,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))

  return {
    series,
    cities: collapseCityLabels(rawCities),
    decades: [...decades].sort((a, b) => Number(b) - Number(a)),
    availability: [...availability].sort(),
  }
}

async function fetchSeriesNameMap(locale: string): Promise<Map<string, string>> {
  const params: Record<string, string> = {
    limit: '100',
    depth: '0',
    'where[status][equals]': 'published',
  }
  SITE_SERIES_SLUGS.forEach((slug, index) => {
    params[`where[slug][in][${index}]`] = slug
  })

  const response = await payloadFetch<{ docs?: PayloadSeriesDocument[] }>(
    '/api/series',
    {
      locale: normalizeLocale(locale),
      searchParams: params,
      noStore: true,
    }
  )

  const map = new Map<string, string>()
  for (const doc of response?.docs ?? []) {
    if (doc.slug) {
      // Live Series display field is `name` (not `title`)
      map.set(doc.slug, doc.name ?? doc.slug)
    }
  }
  return map
}

export async function getHomepageFacets(locale: string): Promise<HomepageFacets> {
  const [docs, seriesNames] = await Promise.all([
    fetchPublishedArtworkDocs(
      locale,
      {
        ...buildSiteSeriesWhereParams(),
        sort: '-createdAt',
        limit: '500',
      },
      { depth: 0 }
    ),
    fetchSeriesNameMap(locale),
  ])

  return buildFacetsFromDocs(docs, seriesNames)
}

/**
 * Separate hero draw — independent of the list query per brief-hero-list-system §3.
 * Production: random pick from `ach.hero.heroEligible: true`. Empty pool → null
 * (plain list, no local-JSON substitution).
 * Opt-in: `HERO_DEV_FALLBACK_SLUG` fetches a specific/random tuning slug.
 */
export async function getHeroEligibleArtwork(locale: string): Promise<Artwork | null> {
  const baseUrl = getPayloadConfig().baseUrl
  const normalizedLocale = normalizeLocale(locale)

  const devSlug = resolveHeroDevFallbackSlug()
  if (devSlug) {
    const poolDocs = await fetchPublishedArtworkDocs(
      locale,
      {
        'where[status][equals]': 'published',
        'where[slug][equals]': devSlug,
        limit: '1',
      },
      { silent: true, depth: 2 }
    )
    const doc = poolDocs[0]
    return doc
      ? mapPayloadArtworkForList(doc, normalizedLocale, baseUrl)
      : null
  }

  const eligibleDocs = await fetchPublishedArtworkDocs(
    locale,
    {
      ...buildSiteSeriesWhereParams('a-colorful-history'),
      'where[ach.hero.heroEligible][equals]': 'true',
      limit: '50',
    },
    { silent: true, depth: 2 }
  )

  if (eligibleDocs.length === 0) return null

  const index = Math.floor(Math.random() * eligibleDocs.length)
  return mapPayloadArtworkForList(eligibleDocs[index], normalizedLocale, baseUrl)
}

/** One shuffle per request, shared by the HTML render and the client payload. */
export const loadHomepage = cache(async (locale: string, filters: HomepageFilters) => {
  const filtersActive = homepageFiltersActive(filters)
  const [heroArtwork, artworks, facets] = await Promise.all([
    filtersActive ? Promise.resolve(null) : getHeroEligibleArtwork(locale),
    getHomepageArtworks(
      locale,
      filtersActive ? filters : { ...filters, sort: 'recent' }
    ),
    getHomepageFacets(locale),
  ])
  const showHero = !filtersActive && heroArtwork != null
  const ordered = filtersActive
    ? artworks
    : orderHomePaintings(artworks, showHero ? heroArtwork : null)

  return {
    heroArtwork,
    artworks,
    ordered,
    facets,
    filters,
    filtersActive,
  }
})
