import HeroListItem from '@/components/Home/HeroListItem'
import HomeFunnels from '@/components/Home/HomeFunnels'
import NewsletterBand from '@/components/Home/NewsletterBand'
import FaultLine from '@/components/UI/FaultLine'
import StudioPeriodLine from '@/components/UI/StudioPeriodLine'
import type { Artwork } from '@/types/artwork'

interface HomePageShellProps {
  heroArtwork: Artwork | null
}

export default function HomePageShell({ heroArtwork }: HomePageShellProps) {
  const hasHero = Boolean(heroArtwork)

  return (
    <main>
      {hasHero && heroArtwork ? (
        <section className="painting-list-page zone-field">
          <div className="painting-list-column">
            <HeroListItem
              key={`hero-${heroArtwork.slug}`}
              artwork={heroArtwork}
            />
          </div>
        </section>
      ) : null}

      {hasHero ? <FaultLine /> : null}

      <section
        className={`px-6 pb-16 l:px-12 ${hasHero ? 'pt-12' : 'pt-28'}`}
      >
        <div className="mx-auto max-w-5xl">
          <HomeFunnels />
          <div className="mt-12">
            <StudioPeriodLine />
          </div>
        </div>
      </section>

      <NewsletterBand />
    </main>
  )
}
