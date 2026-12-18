import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/routing'
import StudioPeriodLine from '@/components/UI/StudioPeriodLine'
import type { HomeInterludeWork } from '@/lib/homeListOrder'

export default async function ImprovementInterlude({
  works,
}: {
  works: HomeInterludeWork[]
}) {
  const t = await getTranslations()
  const pair = works.length > 1

  return (
    <section
      className="home-interlude home-interlude--commissions"
      aria-labelledby="home-interlude-commissions"
    >
      {works.length > 0 ? (
        <div className={`home-interlude-works${pair ? ' home-interlude-works--pair' : ''}`}>
          {works.map((work) => (
            <figure key={work.slug} className="home-interlude-figure">
              <Link href={`/${work.slug}`} className="home-interlude-frame-link">
                <span
                  className="home-interlude-frame"
                  style={{ aspectRatio: `${work.aspectRatio} / 1` }}
                >
                  {work.src ? (
                    <Image
                      src={work.src}
                      alt={work.title}
                      fill
                      className="object-contain"
                      sizes="(min-width: 769px) 18rem, 80vw"
                    />
                  ) : null}
                </span>
              </Link>
              <figcaption className="home-interlude-caption">
                {work.title}
                {work.year ? (
                  <span className="home-interlude-year">{work.year}</span>
                ) : null}
              </figcaption>
            </figure>
          ))}
        </div>
      ) : null}
      <h2 id="home-interlude-commissions" className="home-interlude-title">
        {t('interludeCommissionsHeading')}
      </h2>
      {/* Placeholder copy. */}
      <p className="home-interlude-text">{t('interludeCommissionsLine')}</p>
      <div className="home-interlude-studio">
        <StudioPeriodLine />
      </div>
      <Link href="/commissions" className="home-interlude-link">
        {t('interludeCommissionsLink')}
      </Link>
    </section>
  )
}
