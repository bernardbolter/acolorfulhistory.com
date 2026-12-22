import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/routing'
import StudioPeriodLine from '@/components/UI/StudioPeriodLine'
import { COMMISSION_SIZES, formatEur } from '@/lib/commissions'

export default async function AdvertNotice() {
  const t = await getTranslations()
  const locale = await getLocale()

  return (
    <section className="advert advert-notice" aria-labelledby="advert-notice-title" tabIndex={0}>
      <p className="advert-notice-kicker">{t('advertNoticeKicker')}</p>
      <h2 id="advert-notice-title">{t('advertNoticeTitle')}</h2>
      <p className="advert-notice-by">{t('advertNoticeBy')}</p>
      <div className="advert-cut">
        <Image
          src="/adverts/cut.png"
          alt={t('advertNoticeImageAlt')}
          width={1000}
          height={410}
          className="advert-cut-image"
        />
      </div>
      <div className="advert-notice-modes">
        <div>
          <b>{t('advertNoticeYours')}</b>
          {t('advertNoticeYoursLine')}
        </div>
        <div>
          <b>{t('advertNoticeFound')}</b>
          {t('advertNoticeFoundLine')}
        </div>
        <div>
          <b>{t('advertNoticeTaken')}</b>
          {t('advertNoticeTakenLine')}
        </div>
      </div>
      <div className="advert-notice-rates">
        {COMMISSION_SIZES.map((size) => (
          <div key={size.id}>
            <span>
              {size.widthCm} × {size.heightCm} cm
            </span>
            <b>{formatEur(size.priceEur, locale)}</b>
          </div>
        ))}
      </div>
      <div className="advert-notice-studio">
        <StudioPeriodLine />
      </div>
      <Link href="/commissions" className="advert-notice-button">
        {t('advertNoticeButton')}
      </Link>
    </section>
  )
}
