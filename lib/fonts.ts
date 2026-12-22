import {
  Abril_Fatface,
  Barlow_Semi_Condensed,
  Josefin_Sans,
  Limelight,
  Old_Standard_TT,
} from 'next/font/google'

export const barlow = Barlow_Semi_Condensed({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-barlow',
  display: 'swap',
})

export const limelight = Limelight({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-limelight',
  display: 'swap',
})

/** List card titles only — do not use for page/series Limelight contexts. */
export const josefin = Josefin_Sans({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-josefin',
  display: 'swap',
})

/** Advert faces only. Not registered as Tailwind font families. */
export const abrilFatface = Abril_Fatface({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-advert-display',
  display: 'swap',
})

export const oldStandard = Old_Standard_TT({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-advert-text',
  display: 'swap',
})

export const bodyFontClassName = barlow.className
