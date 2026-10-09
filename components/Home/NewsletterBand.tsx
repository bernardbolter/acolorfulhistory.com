import { getTranslations } from 'next-intl/server'

export default async function NewsletterBand() {
  const url = process.env.NEXT_PUBLIC_NEWSLETTER_URL?.trim()
  if (!url) return null

  const t = await getTranslations()

  return (
    <section className="px-6 pb-24 l:px-12">
      <div className="mx-auto max-w-3xl">
        <p className="text-body text-text-dark">{t('homeNewsletterLead')}</p>
        <p className="mt-4">
          <a
            href={url}
            className="home-cta"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('homeNewsletterLink')}
          </a>
        </p>
      </div>
    </section>
  )
}
