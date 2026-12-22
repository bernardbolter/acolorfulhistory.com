'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react'
import { REVEAL } from '@/lib/revealConfig'

export type RevealPhase = 'done' | 'waiting' | 'playing' | 'settling'

type RevealHandle = {
  slug: string
  node: HTMLElement
  play: () => Promise<void>
  finish: () => void
}

type ListRevealContextValue = {
  enabled: boolean
  register: (handle: RevealHandle) => () => void
  notify: (slug: string, phase: RevealPhase) => void
}

const ListRevealContext = createContext<ListRevealContextValue | null>(null)

export function useListReveal(): ListRevealContextValue | null {
  return useContext(ListRevealContext)
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function ListRevealRoot({
  revealsEnabled,
  children,
}: {
  revealsEnabled: boolean
  children: ReactNode
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const handlesRef = useRef(new Map<string, RevealHandle>())
  const queueRef = useRef<string[]>([])
  const playingRef = useRef<string | null>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const enabled = revealsEnabled

  const applyTint = useCallback(() => {
    const page = rootRef.current?.closest('.painting-list-page')
    if (!(page instanceof HTMLElement)) return
    const mid = window.innerHeight * 0.5
    let accent = ''
    page.querySelectorAll<HTMLElement>('[data-tint]').forEach((node) => {
      const rect = node.getBoundingClientRect()
      if (rect.height && rect.top < mid && rect.bottom > mid) {
        accent = node.dataset.tint || ''
      }
    })
    const baseShare = Math.round((1 - REVEAL.groundTintAccentShare) * 100)
    page.style.backgroundColor = accent
      ? `color-mix(in srgb, #EFEFEF ${baseShare}%, ${accent})`
      : ''
    page.style.transition = `background-color ${REVEAL.groundTintMs}ms ease`
  }, [])

  const pump = useCallback(async () => {
    if (playingRef.current) return
    const nextSlug = queueRef.current.shift()
    if (!nextSlug) return
    const handle = handlesRef.current.get(nextSlug)
    if (!handle) {
      void pump()
      return
    }
    playingRef.current = nextSlug
    try {
      await handle.play()
    } finally {
      if (playingRef.current === nextSlug) playingRef.current = null
      void pump()
    }
  }, [])

  const enqueue = useCallback(
    (slug: string) => {
      if (playingRef.current === slug) return
      if (queueRef.current.includes(slug)) return
      queueRef.current.push(slug)
      void pump()
    },
    [pump]
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-reveal-ready', '1')
  }, [])

  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const slug = (entry.target as HTMLElement).dataset.revealSlug
          if (!slug) continue
          const handle = handlesRef.current.get(slug)
          if (!handle) continue
          if (entry.isIntersecting && entry.intersectionRatio >= REVEAL.inViewThreshold) {
            enqueue(slug)
          } else if (
            !entry.isIntersecting ||
            entry.intersectionRatio <= REVEAL.outOfViewThreshold
          ) {
            if (playingRef.current === slug) {
              handle.finish()
            } else {
              queueRef.current = queueRef.current.filter((queued) => queued !== slug)
            }
          }
        }
      },
      { threshold: [REVEAL.outOfViewThreshold, REVEAL.inViewThreshold] }
    )
    observerRef.current = observer
    handlesRef.current.forEach((handle) => observer.observe(handle.node))

    return () => {
      observer.disconnect()
      observerRef.current = null
    }
  }, [enabled, enqueue])

  useEffect(() => {
    const onScroll = () => applyTint()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    applyTint()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [applyTint])

  const register = useCallback(
    (handle: RevealHandle) => {
      handlesRef.current.set(handle.slug, handle)
      observerRef.current?.observe(handle.node)
      applyTint()
      return () => {
        observerRef.current?.unobserve(handle.node)
        handlesRef.current.delete(handle.slug)
        queueRef.current = queueRef.current.filter((slug) => slug !== handle.slug)
        if (playingRef.current === handle.slug) {
          handle.finish()
          playingRef.current = null
          void pump()
        }
      }
    },
    [applyTint, pump]
  )

  const notify = useCallback(
    (slug: string, phase: RevealPhase) => {
      const article = handlesRef.current.get(slug)?.node.closest('.painting-list-item')
      if (article instanceof HTMLElement) {
        article.dataset.reveal = phase
      }
    },
    []
  )

  const value = useMemo(
    () => ({ enabled, register, notify }),
    [enabled, register, notify]
  )

  return (
    <ListRevealContext.Provider value={value}>
      <div ref={rootRef} className="list-reveal-root">
        {children}
      </div>
    </ListRevealContext.Provider>
  )
}
