import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/routing'
import { PRINTS_LIVE } from '@/lib/prints'

export default async function SmallHistoriesInterlude() {
  const t = await getTranslations()

  return (
    <section
      className="home-interlude home-interlude--prints"
      aria-labelledby="home-interlude-prints"
    >
      <h2 id="home-interlude-prints" className="home-interlude-title">
        {t('interludeSmallHistoriesHeading')}
      </h2>
      <p className="home-interlude-text">{t('interludeSmallHistoriesLine')}</p>
      <ul className="home-interlude-squares" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => (
          <li key={index} className="home-interlude-square" />
        ))}
      </ul>
      {PRINTS_LIVE ? (
        <Link href="/prints" className="home-interlude-link">
          {t('interludeSmallHistoriesHeading')}
        </Link>
      ) : (
        <Link href="/shop#small-histories" className="home-interlude-link">
          {t('interludeSoon')}
        </Link>
      )}
    </section>
  )
}
