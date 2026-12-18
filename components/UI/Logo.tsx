'use client'

import { useContext, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { Link, usePathname, useRouter } from '@/i18n/routing'
import { HistoryContext } from '@/providers/HistoryProvider'
import ColorLogo from '@/svgs/colorLogo'
import {
  getRememberedBrowseHref,
  rememberBrowseView,
} from '@/lib/lastBrowseView'

export default function Logo() {
  const t = useTranslations()
  const pathname = usePathname()
  const router = useRouter()
  const [history] = useContext(HistoryContext)

  const isMenuOpen = history.navOpen
  const isListView = pathname === '/'
  const isMapView = pathname === '/map'
  const showToggle = isListView || isMapView

  useEffect(() => {
    if (isListView) rememberBrowseView('list')
    else if (isMapView) rememberBrowseView('map')
  }, [isListView, isMapView])

  // Open-state shift. ColorLogo is 298px, and .logo-wordmark-chrome adds
  // 1.25rem (20px) on the left, so the wrapper sits 20px left of the ink.
  // Mobile padding is 24px: the ink's right edge lands 24px in from the
  // screen, wrapper at calc(100% - 342px).
  // Desktop panel is 380px with 32px padding: the ink's left edge lands
  // 32px inside the panel, wrapper at calc(100% - 368px).
  // delay-150 lets the browse toggle leave before the wordmark flies.
  // The panel still waits PANEL_OPEN_DELAY_MS (350ms). Duration is unchanged.
  const openShiftClass =
    'left-[calc(100%-342px)] l:left-[calc(100%-368px)] delay-150'

  return (
    <>
      <div
        className={`
          logo-wordmark-shift fixed top-5 z-nav-chrome
          transition-[left] duration-fast ease-in-out
          will-change-[left] pointer-events-none
          ${isMenuOpen ? openShiftClass : 'left-0 delay-0'}
        `}
      >
        <Link
          href="/"
          aria-label={t('aColorfulHistory')}
          tabIndex={isMenuOpen ? -1 : 0}
          aria-disabled={isMenuOpen || undefined}
          className={`
            logo-wordmark-chrome
            focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-text-dark
            ${isMenuOpen ? 'pointer-events-none' : 'pointer-events-auto'}
          `}
          onClick={(event) => {
            if (isMenuOpen) {
              event.preventDefault()
              return
            }
            if (getRememberedBrowseHref() === '/map') {
              event.preventDefault()
              router.push('/map')
            }
          }}
        >
          <ColorLogo />
        </Link>
      </div>

      {showToggle ? (
        <div className="logo-chrome-stack fixed top-5 left-0 z-nav-chrome pointer-events-none">
          <div className="logo-chrome-spacer" aria-hidden />

          <div
            className={`
              browse-toggle-slot
              ${isMenuOpen ? 'browse-toggle-slot--out pointer-events-none' : 'pointer-events-auto'}
            `}
            aria-hidden={isMenuOpen || undefined}
          >
            <div className="logo-meta-chrome">
              <div
                className="flex h-8 items-center rounded-[12px] bg-black/[0.06] p-0.5"
                role="group"
                aria-label={`${t('list')} / ${t('map')}`}
              >
                <button
                  type="button"
                  tabIndex={isMenuOpen ? -1 : 0}
                  onClick={() => {
                    if (!isListView) router.push('/')
                  }}
                  className={`
                    flex h-full items-center rounded-[10px] px-2.5
                    text-switch-label uppercase tracking-widest
                    transition-colors duration-200
                    ${
                      isListView
                        ? 'bg-paint-charcoal text-paint-warm-white'
                        : 'bg-transparent text-[#888] hover:text-text-dark'
                    }
                  `}
                  aria-pressed={isListView}
                >
                  {t('list')}
                </button>
                <button
                  type="button"
                  tabIndex={isMenuOpen ? -1 : 0}
                  onClick={() => {
                    if (!isMapView) router.push('/map')
                  }}
                  className={`
                    flex h-full items-center rounded-[10px] px-2.5
                    text-switch-label uppercase tracking-widest
                    transition-colors duration-200
                    ${
                      isMapView
                        ? 'bg-paint-charcoal text-paint-warm-white'
                        : 'bg-transparent text-[#888] hover:text-text-dark'
                    }
                  `}
                  aria-pressed={isMapView}
                >
                  {t('map')}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
