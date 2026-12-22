import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/routing'
import { PRINTS_LIVE } from '@/lib/prints'
import type { StereoPanel } from '@/lib/stereoAdvert'

export default async function AdvertSmallHistories({
  frames,
}: {
  frames: StereoPanel[]
}) {
  const t = await getTranslations()

  return (
    <section className="advert advert-prints" aria-labelledby="advert-prints-title">
      <div className="advert-prints-wall">
        <h2 id="advert-prints-title">{t('advertPrintsTitle')}</h2>
        <ul className="advert-prints-frames">
          {frames.map((frame) => (
            <li key={frame.slug} className="advert-prints-frame">
              <span
                className="advert-prints-picture"
                style={{ aspectRatio: `${frame.aspectRatio} / 1` }}
              >
                <Image
                  src={frame.src}
                  alt={frame.title}
                  fill
                  className="advert-prints-image"
                  sizes="(min-width: 769px) 8rem, 28vw"
                />
              </span>
            </li>
          ))}
        </ul>
        <div className="advert-prints-shelf" aria-hidden="true" />
      </div>
      <div className="advert-prints-offer">
        <p>{t('advertPrintsLine')}</p>
        {PRINTS_LIVE ? (
          <Link href="/prints" className="advert-prints-button">
            {t('advertPrintsButton')}
          </Link>
        ) : (
          <span className="advert-prints-soon">{t('comingSoon')}</span>
        )}
      </div>
    </section>
  )
}
