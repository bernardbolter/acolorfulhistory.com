'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'

interface CommissionAskProps {
  slug: string
}

export default function CommissionAsk({ slug }: CommissionAskProps) {
  const t = useTranslations()

  return (
    <p className="mt-8 text-body text-text-dark">
      {t('commissionAskLead')}{' '}
      <Link
        href={`/commissions?source=artwork-${slug}`}
        className="home-cta"
      >
        {t('commissionAskLink')}
      </Link>
    </p>
  )
}
