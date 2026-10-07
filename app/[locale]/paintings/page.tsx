import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import PaintingList from '@/components/Home/PaintingList'
import SiteChrome from '@/components/Shell/SiteChrome'
import {
  getHomepageArtworks,
  getHomepageFacets,
  parseHomepageFilters,
} from '@/lib/homepageArtworks'

interface Props {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    title: t('paintingsMetaTitle'),
    description: t('paintingsMetaDescription'),
    alternates: {
      canonical: `/${locale}/paintings`,
      languages: {
        en: '/en/paintings',
        de: '/de/paintings',
      },
    },
  }
}

export default async function PaintingsPage({ params, searchParams }: Props) {
  const { locale } = await params
  const filters = parseHomepageFilters(await searchParams)

  const [artworks, facets] = await Promise.all([
    getHomepageArtworks(locale, filters),
    getHomepageFacets(locale),
  ])

  return (
    <div>
      <PaintingList
        artworks={artworks}
        showHero={false}
        showControls
        facets={facets}
        filters={filters}
      />
      <SiteChrome />
    </div>
  )
}
