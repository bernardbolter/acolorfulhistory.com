import SiteChrome from '@/components/Shell/SiteChrome'
import { getTranslations } from 'next-intl/server'

export default async function DatenschutzPage() {
  const t = await getTranslations()

  return (
    <div>
      <main className="min-h-screen bg-surface-page px-6 pt-28 pb-24 l:px-12">
        <h1 className="font-display text-artwork-title text-text-primary">{t('datenschutz')}</h1>
        <p className="mt-6 text-body text-text-muted">{t('legalTextToFollow')}</p>
      </main>
      <SiteChrome />
    </div>
  )
}
