'use client'

import type { CSSProperties } from 'react'
import { Link } from '@/i18n/routing'
import PaintingListMeta from '@/components/Home/PaintingListMeta'
import PaintingReveal from '@/components/Home/PaintingReveal'
import TextShape from '@/components/Home/TextShape'
import YearLabel from '@/components/Home/YearLabel'
import { listCardTitle, listCardYearLabel } from '@/lib/listCardYear'
import {
  listImageOrientationClass,
  listImageSizes,
  listImageStyleVars,
  resolveListAspectRatio,
} from '@/lib/listImageSizing'
import type { PaintingAccent } from '@/lib/paintingAccents'
import type { Artwork } from '@/types/artwork'

interface ListCardProps {
  artwork: Artwork
  accent: PaintingAccent
  priority?: boolean
  isHeroSlot?: boolean
}

export default function ListCard({ artwork, accent, priority, isHeroSlot }: ListCardProps) {
  const imageUrl =
    artwork.primaryImageUrl || artwork.artworkFields.artworkImage?.mediaItemUrl
  const aspectRatio = resolveListAspectRatio(artwork.aspectRatio)
  const orientationClass = listImageOrientationClass(artwork.artworkFields.orientation)
  const imageStyleVars = listImageStyleVars(artwork)
  const year = listCardYearLabel(artwork)
  const title = listCardTitle(artwork)

  return (
    <article
      className="painting-list-item"
      data-hero-slot={isHeroSlot ? 'true' : undefined}
      data-tint={accent.accent}
    >
      <Link
        href={`/${artwork.slug}`}
        className={`painting-list-card ${orientationClass}`}
        style={imageStyleVars as CSSProperties}
      >
        <div
          className="painting-list-image painting-list-image--blur"
          style={{
            ...imageStyleVars,
            aspectRatio: `${aspectRatio} / 1`,
          }}
        >
          {imageUrl && (
            <PaintingReveal
              slug={artwork.slug}
              src={imageUrl}
              alt={artwork.title}
              sizes={listImageSizes(artwork)}
              priority={priority}
            />
          )}
        </div>

        <div className="painting-list-copy">
          <TextShape
            shape={accent.shape}
            shapeHex={accent.shapeHex}
            faded
          />
          <h2 className="painting-list-title">{title}</h2>
          <YearLabel year={year} accent={accent.accent} />
          <PaintingListMeta artwork={artwork} />
        </div>
      </Link>
    </article>
  )
}
