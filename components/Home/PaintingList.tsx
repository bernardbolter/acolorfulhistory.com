import { getTranslations } from 'next-intl/server'
import HeroListItem from '@/components/Home/HeroListItem'
import HomeListControls from '@/components/Home/HomeListControls'
import ListCard from '@/components/Home/ListCard'
import type {
  HomepageFacets,
  HomepageFilters,
} from '@/lib/homepageArtworks'
import { getPaintingAccent } from '@/lib/paintingAccents'
import type { Artwork } from '@/types/artwork'

interface PaintingListProps {
  artworks: Artwork[]
  heroArtwork?: Artwork | null
  showHero?: boolean
  /**
   * Phase 3: filter bar on `/paintings` only. Homepage (`/`) leaves this false
   * so behaviour stays list-only with no controls.
   */
  showControls?: boolean
  facets?: HomepageFacets
  filters?: HomepageFilters
}

export default async function PaintingList({
  artworks,
  heroArtwork,
  showHero = false,
  showControls = false,
  facets,
  filters,
}: PaintingListProps) {
  const t = await getTranslations()

  const listArtworks =
    showHero && heroArtwork
      ? artworks.filter((artwork) => artwork.slug !== heroArtwork.slug)
      : artworks

  if (listArtworks.length === 0 && !showHero) {
    return (
      <main className="painting-list-page zone-field">
        {showControls && facets && filters ? (
          <HomeListControls facets={facets} filters={filters} />
        ) : null}
        <p className="text-body text-text-muted">{t('noMatchingArtworks')}</p>
      </main>
    )
  }

  return (
    <main className="painting-list-page zone-field">
      {showControls && facets && filters ? (
        <HomeListControls facets={facets} filters={filters} />
      ) : null}

      <div className="painting-list-column">
        {showHero && heroArtwork && (
          <HeroListItem
            key={`hero-${heroArtwork.slug}`}
            artwork={heroArtwork}
            accent={getPaintingAccent(heroArtwork.slug)}
          />
        )}

        {listArtworks.map((artwork) => (
          <ListCard
            key={artwork.slug}
            artwork={artwork}
            accent={getPaintingAccent(artwork.slug)}
          />
        ))}
      </div>
    </main>
  )
}
