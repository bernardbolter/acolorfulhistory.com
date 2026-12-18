'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link, routing, usePathname } from '@/i18n/routing'
import { useHistory } from '@/providers/HistoryProvider'
import { LEGAL_NAV_LINKS } from '@/lib/legalLinks'
import { PRINTS_LIVE } from '@/lib/prints'

type NavPhase = 'closed' | 'open' | 'closing'

const CLOSE_LINKS_MS = 150
const PANEL_OPEN_DELAY_MS = 350

const LANGUAGE_LABEL_KEYS: Record<string, string> = {
  en: 'languageEnglish',
  de: 'languageDeutsch',
}

const NEWSLETTER_URL = process.env.NEXT_PUBLIC_NEWSLETTER_URL?.trim() ?? ''

type NavItem = {
  href: string
  labelKey: string
  descKey?: string
  soon?: boolean
  /** Logo-letter fill. See PRIMARY_LINKS. */
  navColor: string
}

/*
 * Descriptor lines and the "soon" tag are placeholder copy.
 * Small Histories goes to /prints when PRINTS_LIVE is set. Until then it
 * points at /, because the homepage interlude anchor is not on this branch.
 */
/*
 * Square colours follow the logo, one letter each, in word order.
 * There is no Shop item, so C (the letter after A) is on Available now.
 * F is paint-sky-warm, #A8D6E8, which disappears on the panel;
 * Mediums of Perception uses U, paint-sky-vivid.
 *   Paintings            A          paint-deep-gold
 *   Available now        C          paint-burnt-amber
 *   Small Histories      O          paint-terracotta
 *   Commissions          L          paint-dusty-salmon
 *   Mediums of Perception U         paint-sky-vivid
 *   About                L (last)   paint-gate
 */
const PRIMARY_LINKS: NavItem[] = [
  { href: '/', labelKey: 'paintings', descKey: 'navPaintingsDesc', navColor: 'bg-paint-deep-gold' },
  {
    href: '/paintings?availability=available',
    labelKey: 'availableNow',
    descKey: 'navAvailableNowDesc',
    navColor: 'bg-paint-burnt-amber',
  },
  {
    href: PRINTS_LIVE ? '/prints' : '/',
    labelKey: 'smallHistories',
    descKey: 'navSmallHistoriesDesc',
    soon: !PRINTS_LIVE,
    navColor: 'bg-paint-terracotta',
  },
  {
    href: '/commissions',
    labelKey: 'commissions',
    descKey: 'navCommissionsDesc',
    navColor: 'bg-paint-dusty-salmon',
  },
  {
    href: '/series/mediums-of-perception',
    labelKey: 'mediumsOfPerception',
    descKey: 'navMopDesc',
    navColor: 'bg-paint-sky-vivid',
  },
  { href: '/about', labelKey: 'about', navColor: 'bg-paint-gate' },
]

function pathOf(href: string) {
  return href.split('?')[0]
}

export default function Nav() {
  const [history, setHistory] = useHistory()
  const t = useTranslations()
  const locale = useLocale()
  const pathname = usePathname()
  const [phase, setPhase] = useState<NavPhase>('closed')
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isMenuOpen = history.navOpen
  const panelVisible = phase === 'open' || phase === 'closing'
  const linksEnter = phase === 'open'
  const linksExit = phase === 'closing'
  const scrimVisible = panelVisible

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current)
    }
  }, [])

  const openMenu = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    setHistory((state) => ({ ...state, navOpen: true }))
    setPhase('open')
  }

  const closeMenu = () => {
    if (phase === 'closing' || phase === 'closed') return
    setPhase('closing')
    closeTimer.current = setTimeout(() => {
      setHistory((state) => ({ ...state, navOpen: false }))
      setPhase('closed')
      closeTimer.current = null
    }, CLOSE_LINKS_MS)
  }

  const toggleMenu = () => {
    if (isMenuOpen || phase === 'open' || phase === 'closing') {
      closeMenu()
    } else {
      openMenu()
    }
  }

  const current = (href: string) => {
    const path = pathOf(href)
    if (path === '/') return pathname === '/'
    return pathname === path || pathname.startsWith(`${path}/`)
  }

  const linkIsCurrent = (link: NavItem) => {
    if (link.labelKey === 'smallHistories' && !PRINTS_LIVE) return false
    return current(link.href)
  }

  const quietLinkClass = (href: string) =>
    `inline-block py-0.5 hover:text-text-dark hover:underline ${
      current(href) ? 'text-text-dark underline' : 'text-text-secondary'
    }`

  const itemMotionClass = linksExit
    ? 'nav-item-motion opacity-0 translate-x-8 transition-[opacity,transform] duration-[150ms] ease-in-out delay-0'
    : linksEnter
      ? 'nav-item-motion opacity-100 translate-x-0 transition-[opacity,transform] duration-[220ms] ease-in'
      : 'nav-item-motion opacity-0 translate-x-full'

  /** Top-down. Lands after PANEL_OPEN_DELAY_MS, same window as before. */
  const itemDelayMs = (index: number) => PANEL_OPEN_DELAY_MS + 60 + index * 40

  const itemStyle = (index: number) =>
    linksEnter ? { transitionDelay: `${itemDelayMs(index)}ms` } : undefined

  const secondary: { key: string; node: ReactNode }[] = [
    {
      key: 'map',
      node: (
        <Link href="/map" className={quietLinkClass('/map')} onClick={closeMenu}>
          {t('map')}
        </Link>
      ),
    },
  ]

  if (NEWSLETTER_URL) {
    secondary.push({
      key: 'newsletter',
      node: (
        <a
          href={NEWSLETTER_URL}
          className="inline-block py-0.5 text-text-secondary hover:text-text-dark hover:underline"
          target="_blank"
          rel="noopener noreferrer"
          onClick={closeMenu}
        >
          {t('newsletter')}
        </a>
      ),
    })
  }

  for (const code of routing.locales) {
    const labelKey = LANGUAGE_LABEL_KEYS[code]
    const label = labelKey ? t(labelKey) : code
    const selected = code === locale
    secondary.push({
      key: `lang-${code}`,
      node: selected ? (
        <span aria-current="true" className="font-medium text-text-dark">
          {label}
        </span>
      ) : (
        <Link
          href={pathname}
          locale={code}
          className="text-text-secondary hover:text-text-dark"
          onClick={closeMenu}
        >
          {label}
        </Link>
      ),
    })
  }

  const legalLinks = LEGAL_NAV_LINKS.filter(
    (item): item is { labelKey: 'impressum' | 'datenschutz'; href: string } =>
      Boolean(item.href)
  )

  for (const item of legalLinks) {
    secondary.push({
      key: item.labelKey,
      node: (
        <Link href={item.href} className={quietLinkClass(item.href)} onClick={closeMenu}>
          {t(item.labelKey)}
        </Link>
      ),
    })
  }

  const primaryStart = 2
  const secondaryStart = primaryStart + PRIMARY_LINKS.length

  return (
    <section className="w-full">
      <div
        className={`
          fixed right-0 z-nav-chrome
          transition-[top] duration-fast ease-in-out
          ${isMenuOpen ? 'top-14' : 'top-2.5'}
        `}
      >
        <div className="nav-chrome-cluster">
          <button
            type="button"
            className="nav-menu-toggle relative focus:outline-none"
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
            aria-controls="navigation"
          >
            <span
              className={`
                block absolute left-[7px] h-0.5 rounded-sm bg-menu-color transition-all duration-300
                ${isMenuOpen ? 'top-[20px] w-[23px] rotate-[225deg]' : 'top-[9px] w-[23px]'}
              `}
            />
            <span
              className={`
                block absolute left-[7px] h-0.5 rounded-sm bg-menu-color transition-all duration-300
                ${isMenuOpen ? 'top-[20px] opacity-0' : 'top-[16px] w-[17px]'}
              `}
            />
            <span
              className={`
                block absolute left-[7px] h-0.5 rounded-sm bg-menu-color transition-all duration-300
                ${isMenuOpen ? 'top-[20px] w-[23px] rotate-[135deg]' : 'top-[23px] w-[23px]'}
              `}
            />
            <span
              className={`
                block absolute left-[7px] h-0.5 rounded-sm bg-menu-color transition-all duration-300
                ${isMenuOpen ? 'top-[20px] opacity-0' : 'top-[30px] w-[17px]'}
              `}
            />
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-label="Close menu"
        tabIndex={scrimVisible ? 0 : -1}
        onClick={closeMenu}
        className={`
          fixed inset-0 z-[90] border-0 p-0
          bg-black/45 cursor-pointer
          transition-opacity duration-fast ease-in-out
          ${scrimVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
          ${isMenuOpen && phase === 'open' ? 'delay-[350ms]' : 'delay-0'}
        `}
      />

      <nav
        id="navigation"
        aria-hidden={!panelVisible}
        inert={panelVisible ? undefined : true}
        className={`
          fixed inset-x-0 top-0 z-nav-menu w-full
          bg-[#FBFAF7]
          ease-in-out transition-transform duration-fast
          ${panelVisible ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'}
          ${isMenuOpen && phase === 'open' ? 'delay-[350ms]' : 'delay-0'}
          flex min-h-screen flex-col
          l:right-0 l:left-auto l:h-auto l:min-h-[470px] l:w-nav-panel
        `}
      >
        {/*
          The wordmark is the panel heading (it flies in on its own layer).
          Padding clears that wordmark. The old pt-28 cleared the language
          row and the browse toggle, which no longer sit in the top bar.
          decision-four-open-calls-pass-2.md §3–§4 describe that previous chrome.
        */}
        <div className="nav-panel-body flex flex-1 flex-col">
          <div className="ml-auto flex w-full max-w-[18.625rem] flex-1 flex-col l:ml-0 l:max-w-none">
            <div className={`nav-panel-heading ${itemMotionClass}`} style={itemStyle(0)}>
              <p className="text-logo-tag font-normal text-text-primary opacity-80">
                {t('logoTagline')}
              </p>
            </div>

            <div className={`nav-panel-heading mt-1 ${itemMotionClass}`} style={itemStyle(1)}>
              <p className="text-logo-by font-medium text-text-dark/80">
                {t('by')}{' '}
                <a
                  href="https://bernardbolter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    inline-block
                    text-[0.9375rem] font-bold leading-none tracking-[0.03em]
                    text-text-dark/80
                    transition-[letter-spacing,color] duration-300 ease-out
                    hover:tracking-[0.06em] hover:text-text-dark
                    focus-visible:outline-none focus-visible:text-text-dark
                  "
                >
                  Bernard Bolter
                </a>
              </p>
            </div>

            <ul className="mt-8 flex flex-col gap-[1.125rem]">
              {PRIMARY_LINKS.map((link, index) => {
                const active = linkIsCurrent(link)
                return (
                  <li
                    key={link.labelKey}
                    className={itemMotionClass}
                    style={itemStyle(primaryStart + index)}
                  >
                    <Link
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className="nav-primary-link"
                      onClick={closeMenu}
                    >
                      <span
                        aria-hidden="true"
                        className={`nav-primary-mark ${link.navColor} ${active ? 'nav-primary-mark--on' : ''}`}
                      />
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-card text-[1.375rem] font-normal leading-tight text-text-dark">
                            {t(link.labelKey)}
                          </span>
                          {link.soon ? (
                            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-text-muted">
                              {t('navSoon')}
                            </span>
                          ) : null}
                        </span>
                        {link.descKey ? (
                          <span className="mt-0.5 block text-[0.75rem] font-normal leading-snug text-text-muted">
                            {t(link.descKey)}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>

            <div className="nav-quiet-row mt-auto flex flex-wrap items-baseline pt-10 text-[0.8125rem] font-normal leading-snug">
              {secondary.map((item, index) => {
                return (
                  <div
                    key={item.key}
                    className={itemMotionClass}
                    style={itemStyle(secondaryStart + index)}
                  >
                    {item.node}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </nav>
    </section>
  )
}
