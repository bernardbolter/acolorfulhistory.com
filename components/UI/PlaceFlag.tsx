/** Small inline flags. Emoji flags are not used: Windows does not draw them. */
export default function PlaceFlag({ country }: { country: string }) {
  if (country === 'us') {
    return (
      <svg className="place-flag" viewBox="0 0 19 10" aria-hidden="true">
        <rect width="19" height="10" fill="#b22234" />
        <rect y="1.5" width="19" height="1.2" fill="#fff" />
        <rect y="3.8" width="19" height="1.2" fill="#fff" />
        <rect y="6.1" width="19" height="1.2" fill="#fff" />
        <rect y="8.4" width="19" height="1.2" fill="#fff" />
        <rect width="8" height="5.4" fill="#3c3b6e" />
      </svg>
    )
  }
  if (country === 'de') {
    return (
      <svg className="place-flag" viewBox="0 0 15 10" aria-hidden="true">
        <rect width="15" height="10" fill="#000" />
        <rect y="3.33" width="15" height="3.34" fill="#d00" />
        <rect y="6.67" width="15" height="3.33" fill="#ffce00" />
      </svg>
    )
  }
  if (country === 'nl') {
    return (
      <svg className="place-flag" viewBox="0 0 15 10" aria-hidden="true">
        <rect width="15" height="10" fill="#ae1c28" />
        <rect y="3.33" width="15" height="3.34" fill="#fff" />
        <rect y="6.67" width="15" height="3.33" fill="#21468b" />
      </svg>
    )
  }
  return null
}
