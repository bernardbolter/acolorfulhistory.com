'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'
import type { StereoPanel } from '@/lib/stereoAdvert'

export default function AdvertStereoCard({ panels }: { panels: StereoPanel[] }) {
  const t = useTranslations()
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('is-centred')
      return
    }
    if (!window.matchMedia('(hover: none)').matches) return

    const update = () => {
      const rect = node.getBoundingClientRect()
      const mid = rect.top + rect.height / 2
      node.classList.toggle(
        'is-centred',
        Math.abs(mid - window.innerHeight / 2) < window.innerHeight * 0.22
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <section
      ref={ref}
      className="advert advert-stereo"
      aria-labelledby="advert-stereo-title"
      tabIndex={0}
    >
      <span className="advert-stereo-side advert-stereo-side--start">
        {t('advertStereoHistory')}
      </span>
      <span className="advert-stereo-side advert-stereo-side--end">
        {t('advertStereoPlace')}
      </span>
      <div className="advert-stereo-windows">
        {panels.map((panel) => (
          <div
            key={panel.slug}
            className="advert-stereo-window"
            style={{ aspectRatio: `${panel.aspectRatio} / 1` }}
          >
            <Image
              src={panel.src}
              alt={panel.title}
              fill
              className="advert-stereo-image"
              sizes="(min-width: 769px) 16rem, 80vw"
            />
          </div>
        ))}
      </div>
      <div className="advert-stereo-caption">
        <div>
          <h2 id="advert-stereo-title">{t('advertStereoTitle')}</h2>
          <p>{t('advertStereoLine')}</p>
        </div>
        <Link href="/series/mediums-of-perception" className="advert-stereo-button">
          {t('advertStereoButton')}
        </Link>
      </div>
    </section>
  )
}
