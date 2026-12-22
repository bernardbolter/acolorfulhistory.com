import type { PaintingAccentPoint } from '@/lib/paintingAccents'

export default function TextShape({
  shape,
  shapeHex,
  faded,
}: {
  shape: PaintingAccentPoint[] | null
  shapeHex: string | null
  faded: boolean
}) {
  if (!shape || !shapeHex || shape.length < 3) return null

  const xs = shape.map((point) => point[0])
  const ys = shape.map((point) => point[1])
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  const width = Math.max(...xs) - minX || 1
  const height = Math.max(...ys) - minY || 1
  const points = shape.map(([x, y]) => `${x},${y}`).join(' ')

  return (
    <svg
      className={`painting-text-shape${faded ? ' is-faded' : ''}`}
      viewBox={`${minX} ${minY} ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      <polygon points={points} style={{ ['--shape-fill' as string]: shapeHex }} />
    </svg>
  )
}
