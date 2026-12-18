/** Where the homepage interludes sit. `after` counts paintings, and the hero is painting 1. */
export const HOME_INTERLUDES = [
  { after: 4, type: 'mop' },
  { after: 8, type: 'smallHistories' },
  { after: 12, type: 'improvement' },
] as const

export type HomeInterludeType = (typeof HOME_INTERLUDES)[number]['type']

export const HOME_LIST_INITIAL = 16
export const HOME_LIST_STEP = 12

export type HomeListSlot =
  | { kind: 'painting' }
  | { kind: 'interlude'; after: number; type: HomeInterludeType }
