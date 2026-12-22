import DesignSystemPreview from '@/components/UI/DesignSystemPreview'
import AdvertNotice from '@/components/Home/Adverts/AdvertNotice'
import AdvertSmallHistories from '@/components/Home/Adverts/AdvertSmallHistories'
import AdvertStereoCard from '@/components/Home/Adverts/AdvertStereoCard'
import {
  getSmallHistoryFrames,
  getStereoAdvertPanels,
} from '@/lib/stereoAdvert'

interface Props {
  params: Promise<{ locale: string }>
}

export default async function DesignSystemPage({ params }: Props) {
  const { locale } = await params
  const [panels, frames] = await Promise.all([
    getStereoAdvertPanels(locale),
    getSmallHistoryFrames(locale),
  ])

  return (
    <>
      <DesignSystemPreview />
      <div className="advert-design-system">
        {panels ? <AdvertStereoCard panels={panels} /> : null}
        <AdvertSmallHistories frames={frames} />
        <AdvertNotice />
      </div>
    </>
  )
}
