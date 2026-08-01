import type { CountryStats } from '@/types'

export type SortKey =
  | 'cases'
  | 'todayCases'
  | 'deaths'
  | 'recovered'
  | 'active'
  | 'critical'
  | 'population'
  | 'casesPerOneMillion'
  | 'deathsPerOneMillion'
  | 'tests'
  | 'vaccinationRate'
  | 'country'

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'cases', label: 'Total cases' },
  { value: 'todayCases', label: 'Today’s cases' },
  { value: 'deaths', label: 'Total deaths' },
  { value: 'recovered', label: 'Recovered' },
  { value: 'active', label: 'Active cases' },
  { value: 'critical', label: 'Critical cases' },
  { value: 'population', label: 'Population' },
  { value: 'casesPerOneMillion', label: 'Cases per 1M' },
  { value: 'deathsPerOneMillion', label: 'Deaths per 1M' },
  { value: 'tests', label: 'Tests' },
  { value: 'vaccinationRate', label: 'Vaccination rate' },
]

export const CONTINENTS = ['All', 'Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America', 'Antarctica']

export function sortCountries(countries: CountryStats[], key: SortKey, ascending: boolean): CountryStats[] {
  const dir = ascending ? 1 : -1
  return [...countries].sort((a, b) => {
    if (key === 'country') return dir * a.country.localeCompare(b.country)
    const av = a[key] ?? -1
    const bv = b[key] ?? -1
    return dir * (av - bv)
  })
}

export function filterCountries(
  countries: CountryStats[],
  opts: { search?: string; continent?: string; minPopulation?: number; maxPopulation?: number },
): CountryStats[] {
  const search = opts.search?.trim().toLowerCase() ?? ''
  return countries.filter((c) => {
    if (search && !c.country.toLowerCase().includes(search) && !(c.countryInfo.iso3 ?? '').toLowerCase().includes(search)) {
      return false
    }
    if (opts.continent && opts.continent !== 'All' && c.continent !== opts.continent) return false
    if (opts.minPopulation !== undefined && c.population < opts.minPopulation) return false
    if (opts.maxPopulation !== undefined && c.population > opts.maxPopulation) return false
    return true
  })
}
