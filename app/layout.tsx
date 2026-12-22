// app/layout.tsx
import './globals.css'
import type { Metadata } from 'next'
import {
  barlow,
  limelight,
  josefin,
  abrilFatface,
  oldStandard,
  bodyFontClassName,
} from '@/lib/fonts'
import { REVEAL_BOOT_SCRIPT } from '@/lib/revealBootScript'

export const metadata: Metadata = {
  title: 'A Colorful History',
  description: 'Painting, photography and history — Bernard Bolter',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${barlow.variable} ${limelight.variable} ${josefin.variable} ${abrilFatface.variable} ${oldStandard.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: REVEAL_BOOT_SCRIPT }} />
      </head>
      <body className={`${bodyFontClassName} antialiased`}>{children}</body>
    </html>
  )
}
