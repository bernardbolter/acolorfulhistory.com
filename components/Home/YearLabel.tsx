import { inkOnAccent } from '@/lib/listCardYear'

export default function YearLabel({
  year,
  accent,
}: {
  year: string | null
  accent: string
}) {
  if (!year) return null
  return (
    <span
      className="painting-list-year"
      style={{ background: accent, color: inkOnAccent(accent) }}
    >
      {year}
    </span>
  )
}
