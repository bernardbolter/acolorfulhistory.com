/**
 * Impressum and Datenschutz in the nav.
 *
 * TODO: neither route exists, and there is no Payload page for either.
 * Set `href` when the page exists. Null omits that link.
 */
export const LEGAL_NAV_LINKS: {
  labelKey: 'impressum' | 'datenschutz'
  href: string | null
}[] = [
  { labelKey: 'impressum', href: null },
  { labelKey: 'datenschutz', href: null },
]
