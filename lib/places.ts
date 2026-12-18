/**
 * City → country for the menu Places line.
 * A new city is one line. Countries with no painting on the site are omitted
 * by `placesForCities`.
 */
export const CITY_COUNTRY: Record<string, string> = {
  'San Francisco': 'us',
  Berlin: 'de',
  Hamburg: 'de',
  Rotterdam: 'nl',
}

export function countryForCity(city: string): string | undefined {
  const key = city.trim().toLowerCase()
  if (!key) return undefined
  for (const [name, code] of Object.entries(CITY_COUNTRY)) {
    if (name.toLowerCase() === key) return code
  }
  return undefined
}

export function placesForCities(
  cities: string[]
): { country: string; cities: string[] }[] {
  const grouped = new Map<string, string[]>()
  for (const city of cities) {
    const country = countryForCity(city)
    if (!country) continue
    const list = grouped.get(country) ?? []
    if (!list.some((item) => item.toLowerCase() === city.trim().toLowerCase())) {
      list.push(city)
    }
    grouped.set(country, list)
  }

  const order = [...new Set(Object.values(CITY_COUNTRY))]
  return order
    .filter((country) => grouped.has(country))
    .map((country) => ({
      country,
      cities: (grouped.get(country) ?? []).sort((a, b) => a.localeCompare(b)),
    }))
}
