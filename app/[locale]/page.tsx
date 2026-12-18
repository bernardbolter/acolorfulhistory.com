import HomePageShell from '@/components/Home/HomePageShell'
import SiteChrome from '@/components/Shell/SiteChrome'
import { loadHomepage, parseHomepageFilters } from '@/lib/homepageArtworks'

interface Props {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function HomePage({ params, searchParams }: Props) {
  const { locale } = await params
  const loaded = await loadHomepage(locale, parseHomepageFilters(await searchParams))

  return (
    <div>
      <HomePageShell {...loaded} />
      <SiteChrome />
    </div>
  )
}
