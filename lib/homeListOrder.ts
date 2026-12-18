import type { Artwork } from '@/types/artwork'

function shuffleArtworks(artworks: Artwork[]): Artwork[] {
  const copy = [...artworks]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function imageSrc(artwork: Artwork): string {
  return (
    artwork.primaryImageUrl ||
    artwork.artworkFields.artworkImage?.mediaItemUrl ||
    ''
  )
}

/** Available paintings first, then the rest. Each group is shuffled once per load. */
export function orderHomePaintings(
  artworks: Artwork[],
  hero: Artwork | null
): Artwork[] {
  const rest = hero
    ? artworks.filter((artwork) => artwork.slug !== hero.slug)
    : artworks
  const available = shuffleArtworks(
    rest.filter((artwork) => artwork.artworkFields.forsale)
  )
  const others = shuffleArtworks(
    rest.filter((artwork) => !artwork.artworkFields.forsale)
  )
  return hero ? [hero, ...available, ...others] : [...available, ...others]
}

export function isPowellArtwork(artwork: Artwork): boolean {
  return /powell/i.test(artwork.slug) || /powell/i.test(artwork.title)
}

export function findMopArtwork(artworks: Artwork[]): Artwork | null {
  const matches = artworks
    .filter((artwork) => {
      const series = artwork.seriesSlug
      return (
        (series === 'mediums-of-perception' || series === 'mediums-of-war') &&
        Boolean(imageSrc(artwork))
      )
    })
    .sort((a, b) => a.slug.localeCompare(b.slug))
  return matches[0] ?? null
}

export type HomeInterludeWork = {
  slug: string
  title: string
  year: number | null
  src: string
  aspectRatio: number
}

export function toInterludeWork(artwork: Artwork): HomeInterludeWork {
  const year =
    typeof artwork.yearCreated === 'number' && artwork.yearCreated > 0
      ? artwork.yearCreated
      : null
  return {
    slug: artwork.slug,
    title: artwork.title,
    year,
    src: imageSrc(artwork),
    aspectRatio:
      typeof artwork.aspectRatio === 'number' && artwork.aspectRatio > 0
        ? artwork.aspectRatio
        : 1,
  }
}
