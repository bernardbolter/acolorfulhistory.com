'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import { useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/routing'
import HomeListControls from '@/components/Home/HomeListControls'
import type { HomepageFacets, HomepageFilters } from '@/lib/homepageArtworks'
import type { UnifiedAvailability } from '@/lib/unifiedAvailability'

function subscribeHero(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange)
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class'],
  })
  return () => observer.disconnect()
}

function heroHasSettled() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  const hero = document.querySelector('.hero-list-item')
  if (!hero) return true
  return hero.classList.contains('is-at-end')
}

function availabilityLabelKey(value: UnifiedAvailability): string {
  switch (value) {
    case 'available':
      return 'availabilityAvailable'
    case 'sold':
      return 'availabilitySold'
    case 'not-for-sale':
      return 'availabilityNotForSale'
    case 'on-loan':
      return 'availabilityOnLoan'
    case 'prints-only':
      return 'availabilityPrintsOnly'
  }
}

export default function HomeFilterBar({
  facets,
  filters,
  count,
  waitForHero,
}: {
  facets: HomepageFacets
  filters: HomepageFilters
  count: number
  waitForHero: boolean
}) {
  const t = useTranslations()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const settled = useSyncExternalStore(
    subscribeHero,
    () => (waitForHero ? heroHasSettled() : true),
    () => !waitForHero
  )

  const chips = useMemo(() => {
    const items: { key: keyof HomepageFilters; label: string }[] = []
    if (filters.country) items.push({ key: 'country', label: filters.country.toUpperCase() })
    if (filters.city) items.push({ key: 'city', label: filters.city })
    if (filters.decade) items.push({ key: 'decade', label: `${filters.decade}s` })
    if (filters.availability) {
      items.push({
        key: 'availability',
        label: t(availabilityLabelKey(filters.availability)),
      })
    }
    if (filters.sort && filters.sort !== 'random') {
      items.push({
        key: 'sort',
        label: filters.sort === 'recent' ? t('sortMostRecent') : t('sortChronological'),
      })
    }
    return items
  }, [filters, t])

  const clearChip = (key: keyof HomepageFilters) => {
    const params = new URLSearchParams()
    const next = { ...filters, [key]: undefined }
    if (next.sort && next.sort !== 'random') params.set('sort', next.sort)
    if (next.series) params.set('series', next.series)
    if (next.country) params.set('country', next.country)
    if (next.city) params.set('city', next.city)
    if (next.decade) params.set('decade', next.decade)
    if (next.availability) params.set('availability', next.availability)
    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname)
  }

  if (!settled) return null

  return (
    <div className="home-filter-dock">
      {open ? (
        <div className="home-filter-sheet" role="dialog" aria-label={t('homeFilterSort')}>
          <HomeListControls facets={facets} filters={filters} omitSeries />
          <button
            type="button"
            className="home-filter-close"
            onClick={() => setOpen(false)}
          >
            {t('homeFilterClose')}
          </button>
        </div>
      ) : null}
      <div className="home-filter-bar">
        <button
          type="button"
          className="home-filter-toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {t('homeFilterSort')}
        </button>
        <span className="home-filter-count">{t('homeFilterCount', { count })}</span>
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            className="home-filter-chip"
            onClick={() => clearChip(chip.key)}
          >
            {chip.label}
            <span aria-hidden="true"> ×</span>
          </button>
        ))}
      </div>
    </div>
  )
}
