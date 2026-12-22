/** Timings and geometry for the list strip reveal. Section 21.3. */
export const REVEAL = {
  waitMs: 350,
  crossMs: 1650,
  holdMs: 260,
  stripFadeMs: 550,
  textSlideMs: 700,
  textSlidePx: 24,
  shapeFadeMs: 1500,
  shapeFadeDelayMs: 150,
  stripWidthPx: 10,
  stripWidthMidPx: 24,
  stripGapPx: 7,
  stripOvershootPx: 10,
  inViewThreshold: 0.45,
  outOfViewThreshold: 0,
  groundTintMs: 1200,
  groundTintAccentShare: 0.09,
  sessionKeyPrefix: 'ach-strip:',
} as const

export function stripSessionKey(slug: string): string {
  return `${REVEAL.sessionKeyPrefix}${slug}`
}
