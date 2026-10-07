import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import NeighborhoodPageShell from '@/components/Pages/NeighborhoodPageShell'
import SiteChrome from '@/components/Shell/SiteChrome'
import { sanitizeCommissionSource } from '@/lib/commissions'

interface Props {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    title: t('commissionsMetaTitle'),
    description: t('commissionsMetaDescription'),
  }
}

export default async function CommissionsPage({ params, searchParams }: Props) {
  await params
  const query = await searchParams
  const rawSource = Array.isArray(query.source) ? query.source[0] : query.source
  const source = sanitizeCommissionSource(rawSource)
  const inquiryEmail = process.env.NEIGHBORHOOD_INQUIRY_EMAIL || undefined

  return (
    <div>
      <NeighborhoodPageShell inquiryEmail={inquiryEmail} source={source} />
      <SiteChrome />
    </div>
  )
}
