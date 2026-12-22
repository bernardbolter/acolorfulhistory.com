import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import ListCard from '@/components/Home/ListCard'
import SiteChrome from '@/components/Shell/SiteChrome'
import { Link } from '@/i18n/routing'
import { getHomepageArtworks } from '@/lib/homepageArtworks'
import { getPaintingAccent } from '@/lib/paintingAccents'
import { PRINTS_LIVE } from '@/lib/prints'

interface Props {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    title: t('shopMetaTitle'),
    description: t('shopMetaDescription'),
    alternates: {
      canonical: `/${locale}/shop`,
      languages: {
        en: '/en/shop',
        de: '/de/shop',
      },
    },
  }
}

export default async function ShopPage({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale })
  const originals = await getHomepageArtworks(locale, {
    availability: 'available',
    sort: 'recent',
  })

  return (
    <div>
      <main className="shop-page">
        <section id="originals" className="shop-section">
          <h1 className="shop-heading">{t('shopOriginals')}</h1>
          {originals.length === 0 ? (
            // Placeholder. Shown only when no painting resolves as available.
            <p className="shop-note">{t('shopOriginalsEmpty')}</p>
          ) : (
            <div className="shop-originals-grid">
              {originals.map((artwork) => (
                <ListCard
                  key={artwork.slug}
                  artwork={artwork}
                  accent={getPaintingAccent(artwork.slug)}
                />
              ))}
            </div>
          )}
        </section>

        <section id="small-histories" className="shop-section">
          <h2 className="shop-heading">{t('smallHistories')}</h2>
          <p className="shop-note">{t('shopPrintsLine')}</p>
          <ul className="shop-print-squares" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((index) => (
              <li key={index} />
            ))}
          </ul>
          {PRINTS_LIVE ? (
            <Link href="/prints" className="shop-link">
              {t('smallHistories')}
            </Link>
          ) : (
            <p className="shop-soon">{t('shopSoon')}</p>
          )}
        </section>

        {/*
          Future slot: a Mediums of Perception editions section belongs here,
          between Small Histories and the commission line.
        */}

        <p className="shop-close">
          <Link href="/commissions" className="shop-link">
            {t('shopCommissionLead')}
          </Link>
        </p>
      </main>
      <SiteChrome />
    </div>
  )
}
