import { redirect } from '@/i18n/routing'

interface Props {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaintingsPage({ params, searchParams }: Props) {
  const { locale } = await params
  const raw = await searchParams
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string' && value) query.set(key, value)
  }
  const suffix = query.toString()
  redirect({ href: suffix ? `/?${suffix}` : '/', locale })
}
