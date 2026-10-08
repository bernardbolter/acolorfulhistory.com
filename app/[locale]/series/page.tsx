import { redirect } from '@/i18n/routing'

interface Props {
  params: Promise<{ locale: string }>
}

/**
 * Former series explorer index. Permanent redirect also lives in next.config
 * (Phase 3 → /paintings). This page remains as a locale-aware fallback.
 * Nested `/series/mediums-of-perception` routes are unchanged.
 */
export default async function SeriesPage({ params }: Props) {
  const { locale } = await params
  redirect({ href: '/paintings', locale })
}
