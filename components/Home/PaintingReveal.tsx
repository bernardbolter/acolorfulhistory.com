'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useListReveal, type RevealPhase } from '@/components/Home/ListRevealRoot'
import { REVEAL, stripSessionKey } from '@/lib/revealConfig'

interface PaintingRevealProps {
  slug: string
  src: string
  alt: string
  sizes: string
  priority?: boolean
}

function readPlayed(slug: string): boolean {
  try {
    return sessionStorage.getItem(stripSessionKey(slug)) === '1'
  } catch {
    return false
  }
}

function writePlayed(slug: string) {
  try {
    sessionStorage.setItem(stripSessionKey(slug), '1')
  } catch {
    // Private mode or blocked storage: play this visit anyway.
  }
}

function firstPaintDone(): boolean {
  try {
    return performance.getEntriesByType('paint').some(
      (entry) =>
        entry.name === 'first-paint' || entry.name === 'first-contentful-paint'
    )
  } catch {
    return true
  }
}

function isOnScreen(node: HTMLElement): boolean {
  const rect = node.getBoundingClientRect()
  return rect.bottom > 0 && rect.top < window.innerHeight
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
}

function textSide(node: HTMLElement): 'right' | 'below' | 'left' {
  const card = node.closest('.painting-list-card')
  const copy = card?.querySelector('.painting-list-copy')
  if (!(copy instanceof HTMLElement)) return 'below'
  const image = node.getBoundingClientRect()
  const text = copy.getBoundingClientRect()
  if (text.left >= image.right - 4) return 'right'
  if (text.right <= image.left + 4) return 'left'
  return 'below'
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

export default function PaintingReveal({
  slug,
  src,
  alt,
  sizes,
  priority,
}: PaintingRevealProps) {
  const reveal = useListReveal()
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef(0)
  const timerRef = useRef(0)
  const phaseRef = useRef<RevealPhase | 'boot'>('boot')
  const playResolveRef = useRef<(() => void) | null>(null)
  const [phase, setPhase] = useState<RevealPhase | 'boot'>('boot')

  const setRevealPhase = useCallback((next: RevealPhase | 'boot') => {
    phaseRef.current = next
    setPhase(next)
    const article = rootRef.current?.closest('.painting-list-item')
    if (article instanceof HTMLElement && next !== 'boot') {
      article.dataset.reveal = next
    }
  }, [])

  const colourImage = useCallback((): HTMLImageElement | null => {
    const img = rootRef.current?.querySelector('.painting-reveal-colour img')
    return img instanceof HTMLImageElement ? img : null
  }, [])

  const drawStrip = useCallback(
    (progress: number, widthPx: number, towardRight: boolean) => {
      const root = rootRef.current
      const canvas = canvasRef.current
      const img = colourImage()
      if (!root || !canvas || !img || !img.naturalWidth) return
      const box = root.getBoundingClientRect()
      const travel = towardRight ? progress : 1 - progress
      const x = travel * box.width
      canvas.style.width = `${widthPx}px`
      canvas.style.transform = `translateX(${x}px)`
      canvas.style.boxShadow =
        progress > 0 && progress < 1
          ? `-${REVEAL.stripGapPx}px 0 var(--surface-warm-white), ${REVEAL.stripGapPx}px 0 var(--surface-warm-white)`
          : ''
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const sx = Math.min(
        img.naturalWidth - 6,
        Math.max(4, travel * img.naturalWidth)
      )
      ctx.drawImage(img, sx, 0, 1, img.naturalHeight, 0, 0, 1, canvas.height)
    },
    [colourImage]
  )

  const finish = useCallback(() => {
    cancelAnimationFrame(frameRef.current)
    window.clearTimeout(timerRef.current)
    frameRef.current = 0
    writePlayed(slug)
    rootRef.current?.classList.remove('is-settling')
    setRevealPhase('done')
    playResolveRef.current?.()
    playResolveRef.current = null
  }, [setRevealPhase, slug])

  const play = useCallback(async () => {
    const isDone = () => phaseRef.current === 'done'
    if (isDone()) return
    await wait(REVEAL.waitMs)
    if (isDone()) return

    const img = colourImage()
    try {
      if (img?.decode) await img.decode()
      else if (!img?.complete) throw new Error('undecoded')
    } catch {
      finish()
      return
    }
    if (isDone()) return

    const root = rootRef.current
    if (!root) {
      finish()
      return
    }

    const towardRight = textSide(root) !== 'left'
    setRevealPhase('playing')

    await new Promise<void>((resolve) => {
      playResolveRef.current = resolve
      const started = performance.now()
      const side = 1 + REVEAL.stripOvershootPx / Math.max(root.clientWidth, 1)
      const tick = (now: number) => {
        if (phaseRef.current === 'done') {
          resolve()
          return
        }
        const t = Math.min(1, (now - started) / REVEAL.crossMs)
        const x = easeInOutQuad(t) * side
        const width =
          x > 1
            ? REVEAL.stripWidthPx
            : REVEAL.stripWidthPx +
              (REVEAL.stripWidthMidPx - REVEAL.stripWidthPx) *
                Math.min(1, t * 8) *
                Math.min(1, (1 - x) * 8 + 0.01)
        const clip = Math.min(100, x * 100)
        const bw = root.querySelector('.painting-reveal-bw')
        if (bw instanceof HTMLElement) {
          bw.style.clipPath = towardRight
            ? `inset(0 0 0 ${clip}%)`
            : `inset(0 ${clip}% 0 0)`
        }
        drawStrip(Math.min(x, side), width, towardRight)
        if (t < 1) frameRef.current = requestAnimationFrame(tick)
        else {
          timerRef.current = window.setTimeout(() => {
            if (phaseRef.current === 'done') return
            root.classList.add('is-settling')
            setRevealPhase('settling')
            timerRef.current = window.setTimeout(() => {
              finish()
            }, Math.max(REVEAL.stripFadeMs, REVEAL.textSlideMs))
          }, REVEAL.holdMs)
        }
      }
      frameRef.current = requestAnimationFrame(tick)
    })
  }, [colourImage, drawStrip, finish, setRevealPhase])

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reveal?.enabled || reduced || readPlayed(slug)) {
      setRevealPhase('done')
      return
    }
    const node = rootRef.current
    if (!node) {
      setRevealPhase('done')
      return
    }
    if (
      isOnScreen(node) &&
      firstPaintDone() &&
      document.documentElement.getAttribute('data-reveal-arm') !== '1'
    ) {
      setRevealPhase('done')
      return
    }
    setRevealPhase('waiting')
  }, [reveal?.enabled, setRevealPhase, slug])

  const armed =
    phase === 'waiting' || phase === 'playing' || phase === 'settling'

  useEffect(() => {
    const node = rootRef.current
    if (!reveal?.enabled || !node || !armed) return
    return reveal.register({ slug, node, play, finish })
  }, [reveal, slug, play, finish, armed])

  const waiting =
    phase === 'waiting' || phase === 'playing' || phase === 'settling'

  return (
    <div
      ref={rootRef}
      className={`painting-reveal${
        phase === 'waiting' || phase === 'playing' || phase === 'settling'
          ? ' is-armed'
          : ''
      }${phase === 'done' ? ' is-done' : ''}${
        phase === 'playing' ? ' is-playing' : ''
      }${phase === 'settling' ? ' is-settling' : ''}`}
      data-reveal-slug={slug}
    >
      <div className="painting-reveal-colour">
        <Image
          src={src}
          alt={alt}
          fill
          className="object-contain"
          sizes={sizes}
          priority={priority}
        />
      </div>
      {waiting ? (
        <div className="painting-reveal-bw" aria-hidden>
          <Image
            src={src}
            alt=""
            fill
            className="object-contain"
            sizes={sizes}
            priority={priority}
          />
        </div>
      ) : null}
      {waiting ? (
        <canvas
          ref={canvasRef}
          className="painting-reveal-strip"
          width={1}
          height={600}
          aria-hidden
        />
      ) : null}
    </div>
  )
}
