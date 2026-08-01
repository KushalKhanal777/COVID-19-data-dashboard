import { config } from '../config.js'
import { fetchJson } from '../lib/http.js'
import { logger } from '../lib/logger.js'
import { TTLCache } from './cache.js'
import { FALLBACK_NEWS } from './fallback-news.js'
import { demographicsFor } from './demographics.js'
import type {
  CountryDetail,
  CountryInfo,
  CountryStats,
  ForecastPoint,
  GlobalSummary,
  HistoricalPoint,
  HistoricalSeries,
  NewsArticle,
  VaccineCoveragePoint,
} from '../types.js'

const cache = new TTLCache(config.cacheTtlMs)

function url(path: string): string {
  return `${config.covidApiBase}${path}`
}

const cacheKey = (...parts: string[]) => `covid:${parts.join(':')}`

async function cached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const hit = cache.get<T>(key)
  if (hit !== null) return hit
  try {
    const value = await fetcher()
    cache.set(key, value)
    return value
  } catch (err) {
    logger.warn(`upstream fetch failed for ${key}`, (err as Error).message)
    throw err
  }
}

/* ------------------------------ summary ------------------------------ */

interface RawSummary {
  updated: number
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
  oneCasePerPeople: number | null
  oneDeathPerPeople: number | null
  oneTestPerPeople: number | null
  activePerOneMillion: number
  recoveredPerOneMillion: number
  criticalPerOneMillion: number
  affectedCountries: number
  deathsPerHundredThousand: number
  casesPerHundredThousand: number
  testsPerCase: number | null
}

interface RawCoverage {
  timeline: Record<string, number>
}

export async function getGlobalSummary(): Promise<GlobalSummary> {
  return cached(cacheKey('summary'), async () => {
    const [raw, coverage] = await Promise.all([
      fetchJson<RawSummary>(url('/all')),
      fetchJson<RawCoverage>(url('/vaccine/coverage?lastdays=1')).catch(() => ({})),
    ])
    const vaccinations = latestCoverage(coverage)
    const vaccinated = vaccinations !== null && vaccinations > 0 ? vaccinations : null
    return { ...raw, vaccinations, vaccinated }
  })
}

function latestCoverage(coverage: RawCoverage | Record<string, number> | null | undefined): number | null {
  if (!coverage) return null
  const nested = (coverage as RawCoverage).timeline
  const timeline = nested && typeof nested === 'object'
    ? nested
    : (coverage as Record<string, number>)
  const keys = Object.keys(timeline)
  if (keys.length === 0) return null
  return timeline[keys[keys.length - 1]] ?? null
}

/* ------------------------------ countries ------------------------------ */

interface RawCountryInfo {
  _id: number
  iso2: string | null
  iso3: string | null
  lat: number
  long: number
  flag: string
}

interface RawCountry extends RawSummary {
  country: string
  countryInfo: RawCountryInfo
  continent: string
}

interface RawCountryCoverage {
  country: string
  timeline: Record<string, number>
}

export async function getCountries(): Promise<CountryStats[]> {
  return cached(cacheKey('countries'), async () => {
    const [raw, vaccine] = await Promise.all([
      fetchJson<RawCountry[]>(url('/countries')),
      fetchJson<RawCountryCoverage[]>(url('/vaccine/coverage/countries?lastdays=1')).catch(() => []),
    ])
    return raw
      .filter((c) => c.country && c.country !== 'World')
      .map((c) => {
        const vaccinations = lookupCountryVaccine(vaccine, c.country)
        const population = c.population || 0
        const vaccinationRate =
          vaccinations !== null && population > 0 ? (vaccinations / population) * 100 : null
        return { ...c, countryInfo: mapCountryInfo(c.countryInfo), vaccinations, vaccinationRate }
      })
  })
}

function lookupCountryVaccine(
  vaccine: RawCountryCoverage[],
  country: string,
): number | null {
  const entry = vaccine.find((c) => c.country === country)
  if (!entry) return null
  return latestCoverage(entry)
}

function mapCountryInfo(info: RawCountryInfo): CountryInfo {
  return { iso2: info.iso2, iso3: info.iso3, lat: info.lat, long: info.long, flag: info.flag }
}

export function resolveCountry(list: CountryStats[], id: string): CountryStats | undefined {
  const key = id.trim().toLowerCase()
  return list.find(
    (c) =>
      c.country.toLowerCase() === key ||
      c.countryInfo.iso3?.toLowerCase() === key ||
      c.countryInfo.iso2?.toLowerCase() === key,
  )
}

export async function getCountryDetail(id: string): Promise<CountryDetail | null> {
  const countries = await getCountries()
  const stats = resolveCountry(countries, id)
  if (!stats) return null
  const historical = await getHistorical(stats.country, 90)
  const d = demographicsFor(stats.countryInfo.iso3)
  return {
    ...stats,
    capital: d.capital,
    gdp: d.gdpTrillions,
    hospitalBedsPerThousand: d.hospitalBedsPerThousand,
    lifeExpectancy: d.lifeExpectancy,
    region: d.region,
    historical: historical[0]?.timeline ?? [],
  }
}

/* ------------------------------ historical ------------------------------ */

interface RawTimeline {
  timeline: {
    cases: Record<string, number>
    deaths: Record<string, number>
    recovered: Record<string, number>
  }
}

function clampLastDays(lastdays: number): number {
  if (Number.isNaN(lastdays) || lastdays < 1) return 30
  return Math.min(Math.max(Math.round(lastdays), 1), 2000)
}

export async function getHistorical(scope: string, lastdays: number): Promise<HistoricalSeries[]> {
  const days = clampLastDays(lastdays)
  const key = cacheKey('historical', scope.toLowerCase(), String(days))
  return cached(key, async () => {
    const path = scope.toLowerCase() === 'global' || scope.toLowerCase() === 'all'
      ? '/historical/all'
      : `/historical/${encodeURIComponent(scope)}`
    const raw = await fetchJson<RawTimeline>(url(`${path}?lastdays=${days}`))
    const isGlobal = scope.toLowerCase() === 'global' || scope.toLowerCase() === 'all'
    const timelineObj = isGlobal
      ? (raw as unknown as { cases: Record<string, number>; deaths: Record<string, number>; recovered: Record<string, number> })
      : raw.timeline
    const dates = Object.keys(timelineObj.cases).sort()
    const timeline: HistoricalPoint[] = dates.map((date) => ({
      date,
      cases: timelineObj.cases[date] ?? 0,
      deaths: timelineObj.deaths[date] ?? 0,
      recovered: timelineObj.recovered[date] ?? 0,
    }))
    return [{ country: scope, timeline }]
  })
}

export async function getGlobalHistorical(lastdays: number): Promise<HistoricalSeries[]> {
  return getHistorical('global', lastdays)
}

/* ------------------------------ vaccines ------------------------------ */

export async function getVaccineTimeline(lastdays: number): Promise<VaccineCoveragePoint[]> {
  const days = clampLastDays(lastdays)
  const key = cacheKey('vaccine-timeline', String(days))
  return cached(key, async () => {
    const raw = await fetchJson<unknown>(url(`/vaccine/coverage?lastdays=${days}`))
    const timeline = (raw as { timeline?: Record<string, number> }).timeline ?? (raw as Record<string, number>)
    return Object.entries(timeline)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, total]) => ({ date, total }))
  })
}

export async function getVaccineCountries(): Promise<CountryStats[]> {
  const countries = await getCountries()
  return countries
    .filter((c) => c.vaccinations !== null)
    .sort((a, b) => (b.vaccinations ?? 0) - (a.vaccinations ?? 0))
}

/* ------------------------------ news ------------------------------ */

interface RawArticle {
  title: string
  description: string
  url: string
  image: string
  source: { name: string }
  publishedAt: string
  content: string
}

interface RawNews {
  articles: RawArticle[]
}

export interface NewsQuery {
  max?: number
  query?: string
}

export async function getNews(query: NewsQuery = {}): Promise<NewsArticle[]> {
  const max = clampMax(query.max)
  const q = query.query?.trim()
  const key = cacheKey('news', String(max), q ?? '')
  return cached(key, async () => {
    const params = new URLSearchParams({ max: String(max) })
    if (q) params.set('query', q)
    const raw = await fetchJson<RawNews>(url(`/news?${params.toString()}`))
    const articles = raw.articles
      .filter((a) => a.title)
      .map((a) => ({
        title: a.title,
        description: a.description ?? '',
        url: a.url,
        image: a.image ?? '',
        source: a.source?.name ?? 'Unknown',
        publishedAt: a.publishedAt ?? '',
        content: a.content ?? '',
      }))
    return q
      ? articles.filter((a) => `${a.title} ${a.description} ${a.source}`.toLowerCase().includes(q.toLowerCase())).slice(0, max)
      : articles.slice(0, max)
  }).catch(() => {
    const fallback = fallbackNews(q, max)
    cache.set(key, fallback, 5 * 60 * 1000)
    return fallback
  })
}

function clampMax(max: number | undefined): number {
  return Math.min(Math.max(Number.isFinite(max) ? (max as number) : 30, 1), 60)
}

function fallbackNews(q: string | undefined, max: number): NewsArticle[] {
  let list = FALLBACK_NEWS
  if (q) {
    const needle = q.toLowerCase()
    list = list.filter((a) => `${a.title} ${a.description} ${a.source}`.toLowerCase().includes(needle))
  }
  return list.slice(0, max)
}

/* ------------------------------ forecast ------------------------------ */

function toDaily(series: HistoricalPoint[]): { date: string; value: number }[] {
  const daily: { date: string; value: number }[] = []
  for (let i = 1; i < series.length; i += 1) {
    const value = Math.max(0, (series[i]?.cases ?? 0) - (series[i - 1]?.cases ?? 0))
    daily.push({ date: series[i]?.date ?? '', value })
  }
  return daily
}

function linearForecast(daily: { date: string; value: number }[], horizon: number): ForecastPoint[] {
  if (daily.length < 7) return []
  const window = daily.slice(-14)
  const n = window.length
  const xs = window.map((_, i) => i)
  const ys = window.map((p) => p.value)
  const meanX = xs.reduce((a, b) => a + b, 0) / n
  const meanY = ys.reduce((a, b) => a + b, 0) / n
  const denom = xs.reduce((a, b) => a + (b - meanX) ** 2, 0)
  const slope = denom === 0 ? 0 : xs.reduce((acc, x, i) => acc + (x - meanX) * ((ys[i] ?? 0) - meanY), 0) / denom
  const intercept = meanY - slope * meanX

  const result: ForecastPoint[] = daily.map((p) => ({ date: p.date, actual: p.value, predicted: null }))

  const lastDate = new Date(daily[daily.length - 1]?.date ?? new Date())
  for (let step = 1; step <= horizon; step += 1) {
    const d = new Date(lastDate)
    d.setDate(d.getDate() + step)
    const predicted = Math.max(0, intercept + slope * (n - 1 + step))
    result.push({ date: d.toISOString().slice(0, 10), actual: null, predicted })
  }
  return result
}

export async function getForecast(scope: string, lastdays: number): Promise<ForecastPoint[]> {
  const series = await getHistorical(scope, lastdays)
  const timeline = series[0]?.timeline ?? []
  return linearForecast(toDaily(timeline), 14)
}
