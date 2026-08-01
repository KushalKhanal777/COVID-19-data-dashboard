export interface GlobalSummary {
  updated: number
  cases: number
  todayCases: number
  deaths: number
  todayDeaths: number
  recovered: number
  todayRecovered: number
  active: number
  critical: number
  tests: number
  population: number
  casesPerOneMillion: number
  deathsPerOneMillion: number
  recoveredPerOneMillion: number
  activePerOneMillion: number
  criticalPerOneMillion: number
  testsPerOneMillion: number
  affectedCountries: number
  oneCasePerPeople: number | null
  oneDeathPerPeople: number | null
  oneTestPerPeople: number | null
  testsPerCase: number | null
  deathsPerHundredThousand: number
  casesPerHundredThousand: number
  vaccinations: number | null
  vaccinated: number | null
}

export interface CountryInfo {
  iso2: string | null
  iso3: string | null
  lat: number
  long: number
  flag: string
}

export interface CountryStats {
  updated: number
  country: string
  countryInfo: CountryInfo
  cases: number
  todayCases: number
  deaths: number
  todayDeaths: number
  recovered: number
  todayRecovered: number
  active: number
  critical: number
  casesPerOneMillion: number
  deathsPerOneMillion: number
  tests: number
  testsPerOneMillion: number
  population: number
  continent: string
  oneCasePerPeople: number | null
  oneDeathPerPeople: number | null
  oneTestPerPeople: number | null
  activePerOneMillion: number
  recoveredPerOneMillion: number
  criticalPerOneMillion: number
  deathsPerHundredThousand: number
  casesPerHundredThousand: number
  vaccinations: number | null
  vaccinationRate: number | null
}

export interface CountryDetail extends CountryStats {
  capital: string | null
  gdp: number | null
  hospitalBedsPerThousand: number | null
  lifeExpectancy: number | null
  region: string | null
  historical: HistoricalPoint[]
}

export interface HistoricalPoint {
  date: string
  cases: number
  deaths: number
  recovered: number
}

export interface HistoricalSeries {
  country: string
  timeline: HistoricalPoint[]
}

export interface VaccineCoveragePoint {
  date: string
  total: number
}

export interface NewsArticle {
  title: string
  description: string
  url: string
  image: string
  source: string
  publishedAt: string
  content: string
}

export type InsightKind = 'positive' | 'negative' | 'neutral' | 'info'

export interface Insight {
  id: string
  kind: InsightKind
  title: string
  detail: string
  value: number
}

export interface ForecastPoint {
  date: string
  actual: number | null
  predicted: number | null
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system'
  language: string
  units: 'metric' | 'imperial'
  refreshIntervalMinutes: number
  notifications: {
    dataUpdates: boolean
    breakingNews: boolean
    alerts: boolean
  }
}

export interface PublicUser {
  id: string
  email: string
  name: string
  role: string
  preferences: UserPreferences
  favorites: string[]
  recentSearches: string[]
  createdAt: string
}

export interface ApiError {
  error: string
  detail?: string
}
