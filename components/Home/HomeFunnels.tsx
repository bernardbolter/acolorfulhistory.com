import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/routing'
import { PRINTS_LIVE } from '@/lib/prints'

export default async function HomeFunnels() {
  const t = await getTranslations()

  return (
    <div className="grid gap-10 l:grid-cols-3 l:gap-12">
      <div>
        <h2 className="text-body font-semibold text-text-dark">
          {t('homeFunnelCommissionTitle')}
        </h2>
        <p className="mt-3 text-body text-text-dark">
          {t('homeFunnelCommissionBody')}
        </p>
        <p className="mt-4">
          <Link href="/commissions?source=home" className="home-cta">
            {t('homeFunnelCommissionLink')}
          </Link>
        </p>
      </div>

      <div>
        <h2 className="text-body font-semibold text-text-dark">
          {t('homeFunnelPrintsTitle')}
        </h2>
        <p className="mt-3 text-body text-text-dark">
          {t('homeFunnelPrintsBody')}
        </p>
        <p className="mt-4 text-body text-text-dark">
          {PRINTS_LIVE ? (
            <Link href="/prints" className="home-cta">
              {t('homeFunnelPrintsLink')}
            </Link>
          ) : (
            t('comingSoon')
          )}
        </p>
      </div>

      <div>
        <h2 className="text-body font-semibold text-text-dark">
          {t('homeFunnelBrowseTitle')}
        </h2>
        <p className="mt-3 text-body text-text-dark">
          {t('homeFunnelBrowseBody')}
        </p>
        <p className="mt-4">
          <Link href="/paintings" className="home-cta">
            {t('homeFunnelBrowseLink')}
          </Link>
        </p>
      </div>
    </div>
  )
}
