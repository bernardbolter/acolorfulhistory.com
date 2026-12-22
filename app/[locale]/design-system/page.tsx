import DesignSystemPreview from '@/components/UI/DesignSystemPreview'
import AdvertNotice from '@/components/Home/Adverts/AdvertNotice'
import AdvertSmallHistories from '@/components/Home/Adverts/AdvertSmallHistories'
import AdvertStereoCard from '@/components/Home/Adverts/AdvertStereoCard'
import { getHomepageArtworks } from '@/lib/homepageArtworks'
import {
  getStereoAdvertPanels,
  pickSmallHistoryFrames,
} from '@/lib/stereoAdvert'

interface Props {
  params: Promise<{ locale: string }>
}

export default async function DesignSystemPage({ params }: Props) {
  const { locale } = await params
  const [panels, artworks] = await Promise.all([
    getStereoAdvertPanels(locale),
    getHomepageArtworks(locale, { sort: 'recent' }),
  ])

  return (
    <>
      <DesignSystemPreview />
      <div className="advert-design-system">
        {panels ? <AdvertStereoCard panels={panels} /> : null}
        <AdvertSmallHistories frames={pickSmallHistoryFrames(artworks)} />
        <AdvertNotice />
      </div>
    </>
  )
}
