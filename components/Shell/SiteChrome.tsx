import { getLocale } from 'next-intl/server'
import Logo from '@/components/UI/Logo'
import Nav from '@/components/UI/Nav'
import { getHomepageFacets } from '@/lib/homepageArtworks'

export default async function SiteChrome() {
  const locale = await getLocale()
  const facets = await getHomepageFacets(locale)

  return (
    <>
      <Logo />
      <Nav cities={facets.cities} />
    </>
  )
}
