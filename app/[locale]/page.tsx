import HomePageShell from '@/components/Home/HomePageShell'
import SiteChrome from '@/components/Shell/SiteChrome'
import { getHeroEligibleArtwork } from '@/lib/homepageArtworks'

interface Props {
  params: Promise<{ locale: string }>
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  const heroArtwork = await getHeroEligibleArtwork(locale)

  return (
    <div>
      <HomePageShell heroArtwork={heroArtwork} />
      <SiteChrome />
    </div>
  )
}
