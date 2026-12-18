'use client'

import { Children, useState, type ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import {
  HOME_LIST_INITIAL,
  HOME_LIST_STEP,
  type HomeListSlot,
} from '@/lib/homeInterludes'

export default function HomeListReveal({
  slots,
  children,
}: {
  slots: HomeListSlot[]
  children: ReactNode
}) {
  const t = useTranslations()
  const [shown, setShown] = useState(HOME_LIST_INITIAL)
  const nodes = Children.toArray(children)
  const total = slots.filter((slot) => slot.kind === 'painting').length

  let paintingIndex = 0
  const visible: ReactNode[] = []
  slots.forEach((slot, index) => {
    if (slot.kind === 'painting') {
      if (paintingIndex < shown) visible.push(nodes[index])
      paintingIndex += 1
      return
    }
    if (slot.after <= shown) visible.push(nodes[index])
  })

  return (
    <div className="painting-list-column">
      {visible}
      {shown < total ? (
        <button
          type="button"
          className="home-load-more"
          onClick={() => setShown((count) => Math.min(total, count + HOME_LIST_STEP))}
        >
          {t('homeLoadMore')}
        </button>
      ) : null}
    </div>
  )
}
