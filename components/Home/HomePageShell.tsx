import HeroListItem from '@/components/Home/HeroListItem'
import HomeFilterBar from '@/components/Home/HomeFilterBar'
import HomeListReveal from '@/components/Home/HomeListReveal'
import ListRevealRoot from '@/components/Home/ListRevealRoot'
import ImprovementInterlude from '@/components/Home/Interludes/ImprovementInterlude'
import MopInterlude from '@/components/Home/Interludes/MopInterlude'
import SmallHistoriesInterlude from '@/components/Home/Interludes/SmallHistoriesInterlude'
import ListCard from '@/components/Home/ListCard'
import { HOME_INTERLUDES, type HomeListSlot } from '@/lib/homeInterludes'
import { getPaintingAccent } from '@/lib/paintingAccents'
import {
  findMopArtwork,
  isPowellArtwork,
  toInterludeWork,
} from '@/lib/homeListOrder'
import type { HomepageFacets, HomepageFilters } from '@/lib/homepageArtworks'
import type { Artwork } from '@/types/artwork'
import type { ReactNode } from 'react'
import { getTranslations } from 'next-intl/server'

interface HomePageShellProps {
  heroArtwork: Artwork | null
  artworks: Artwork[]
  ordered: Artwork[]
  facets: HomepageFacets
  filters: HomepageFilters
  filtersActive: boolean
}

export default async function HomePageShell({
  heroArtwork,
  artworks,
  ordered,
  facets,
  filters,
  filtersActive,
}: HomePageShellProps) {
  const t = await getTranslations()
  const showHero = !filtersActive && heroArtwork != null

  const slots: HomeListSlot[] = []
  const nodes: ReactNode[] = []

  ordered.forEach((artwork, index) => {
    const position = index + 1
    const isHero = showHero && heroArtwork != null && index === 0 && artwork.slug === heroArtwork.slug
    slots.push({ kind: 'painting' })
    nodes.push(
      isHero && heroArtwork ? (
        <HeroListItem
          key={`hero-${artwork.slug}`}
          artwork={heroArtwork}
          accent={getPaintingAccent(heroArtwork.slug)}
        />
      ) : (
        <ListCard
          key={artwork.slug}
          artwork={artwork}
          accent={getPaintingAccent(artwork.slug)}
        />
      )
    )

    if (filtersActive) return

    for (const interlude of HOME_INTERLUDES) {
      if (interlude.after !== position || interlude.after > ordered.length) continue
      slots.push({ kind: 'interlude', after: interlude.after, type: interlude.type })
      nodes.push(
        <div key={`interlude-${interlude.type}`} className="home-interlude-slot">
          {interlude.type === 'mop' ? (
            <MopInterlude
              work={(() => {
                const mop = findMopArtwork(artworks)
                return mop ? toInterludeWork(mop) : null
              })()}
            />
          ) : interlude.type === 'smallHistories' ? (
            <SmallHistoriesInterlude />
          ) : (
            <ImprovementInterlude
              works={artworks
                .filter(isPowellArtwork)
                .sort((a, b) => (a.yearCreated ?? 0) - (b.yearCreated ?? 0))
                .map(toInterludeWork)}
            />
          )}
        </div>
      )
    }
  })

  return (
    <main
      className="painting-list-page zone-field home-list-page"
      data-reveals={filtersActive ? 'off' : 'on'}
    >
      {ordered.length === 0 ? (
        <p className="text-body text-text-muted">{t('noMatchingArtworks')}</p>
      ) : (
        <>
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{if(document.querySelector('[data-reveals="off"]'))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.documentElement.setAttribute('data-reveal-arm','1');var css='';for(var i=0;i<sessionStorage.length;i++){var key=sessionStorage.key(i);if(!key||key.indexOf('ach-strip:')!==0)continue;if(sessionStorage.getItem(key)!=='1')continue;var slug=key.slice(10).replace(/[^a-z0-9-]/gi,'');if(!slug)continue;css+='html[data-reveal-arm="1"] .painting-reveal[data-reveal-slug="'+slug+'"]:not(.is-armed) .painting-reveal-colour img{filter:none}html[data-reveal-arm="1"] .painting-reveal[data-reveal-slug="'+slug+'"]:not(.is-done){background:transparent}'}if(css){var style=document.createElement('style');style.setAttribute('data-reveal-played','1');style.appendChild(document.createTextNode(css));document.documentElement.appendChild(style)}setTimeout(function(){try{if(!document.documentElement.hasAttribute('data-reveal-ready'))document.documentElement.removeAttribute('data-reveal-arm')}catch(e){}},4000)}catch(e){}})();`,
            }}
          />
          <ListRevealRoot revealsEnabled={!filtersActive}>
            <HomeListReveal slots={slots}>{nodes}</HomeListReveal>
          </ListRevealRoot>
        </>
      )}
      <HomeFilterBar
        facets={facets}
        filters={filters}
        count={ordered.length}
        waitForHero={showHero}
      />
    </main>
  )
}
