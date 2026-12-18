import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/routing'
import type { HomeInterludeWork } from '@/lib/homeListOrder'

export default async function MopInterlude({
  work,
}: {
  work: HomeInterludeWork | null
}) {
  const t = await getTranslations()

  return (
    <section className="home-interlude home-interlude--mop" aria-labelledby="home-interlude-mop">
      {work?.src ? (
        <div className="home-interlude-mop-image">
          <Image
            src={work.src}
            alt={work.title}
            fill
            className="object-contain"
            sizes="(min-width: 769px) 22rem, 80vw"
          />
        </div>
      ) : null}
      <h2 id="home-interlude-mop" className="home-interlude-title">
        {t('interludeMopHeading')}
      </h2>
      {/* Placeholder copy. */}
      <p className="home-interlude-text">{t('interludeMopSentence1')}</p>
      <p className="home-interlude-text">{t('interludeMopSentence2')}</p>
      <Link href="/series/mediums-of-perception" className="home-interlude-link">
        {t('interludeMopLink')}
      </Link>
    </section>
  )
}
