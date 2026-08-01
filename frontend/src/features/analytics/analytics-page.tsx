import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Activity, FlaskConical, HeartPulse, LineChart as LineChartIcon, Percent, ShieldCheck, Syringe, Timer, TrendingUp, type LucideIcon } from 'lucide-react'
import { useMemo } from 'react'
import { CartesianGrid, Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip as RechartsTooltip, XAxis, YAxis, ZAxis } from 'recharts'
import { ChartCard } from '@/components/charts/chart-card'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/states'
import { ChartTooltip } from '@/components/shared/chart-tooltip'
import { SERIES_COLORS, getChartColors } from '@/components/charts/chart-theme'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { severityColor } from '@/components/map/severity'
import { get } from '@/lib/api'
import { formatFullNumber, formatPercent, formatDate, formatCompact } from '@/lib/utils'
import { useDocumentTitle } from '@/hooks/use-hooks'
import { cn } from '@/lib/utils'
import type { CountryStats, GlobalSummary, HistoricalSeries } from '@/types'

interface RateCard {
  label: string
  value: number
  format: (v: number) => string
  icon: LucideIcon
  delta?: number
  hint: string
}

export function AnalyticsPage() {
  useDocumentTitle('Analytics')
  const summaryQuery = useQuery({ queryKey: ['summary'], queryFn: () => get<GlobalSummary>('/summary'), staleTime: 10 * 60 * 1000 })
  const countriesQuery = useQuery({ queryKey: ['countries'], queryFn: () => get<CountryStats[]>('/countries'), staleTime: 10 * 60 * 1000 })
  const historyQuery = useQuery({ queryKey: ['historical', 'global', 90], queryFn: () => get<HistoricalSeries[]>('/historical?scope=global&lastdays=90'), staleTime: 10 * 60 * 1000 })

  const summary = summaryQuery.data
  const countries = useMemo(() => countriesQuery.data ?? [], [countriesQuery.data])
  const timeline = useMemo(() => historyQuery.data?.[0]?.timeline ?? [], [historyQuery.data])

  const daily = useMemo(() => timeline.map((p, i) => (i === 0 ? 0 : Math.max(0, p.cases - (timeline[i - 1]?.cases ?? 0)))), [timeline])

  const rates: RateCard[] = useMemo(() => {
    if (!summary) return []
    const weeklyNew = daily.slice(-7).reduce((a, b) => a + b, 0)
    const prevWeekNew = daily.slice(-14, -7).reduce((a, b) => a + b, 0)
    const monthNew = daily.slice(-30).reduce((a, b) => a + b, 0)
    const prevMonthNew = daily.slice(-60, -30).reduce((a, b) => a + b, 0)
    const growth = summary.cases > 0 ? (weeklyNew / summary.cases) * 100 : 0
    const criticalRatio = summary.active > 0 ? (summary.critical / summary.active) * 100 : 0
    const testingRate = summary.population > 0 ? (summary.tests / summary.population) * 100 : 0
    const coverage = summary.vaccinations && summary.population > 0 ? (summary.vaccinations / summary.population) * 100 : 0

    return [
      { label: 'Growth rate', value: growth, format: (v) => formatPercent(v, 2), icon: TrendingUp, delta: weeklyNew - prevWeekNew, hint: 'New cases this week vs total cases' },
      { label: 'Mortality rate', value: (summary.deaths / Math.max(summary.cases, 1)) * 100, format: (v) => formatPercent(v, 2), icon: Activity, hint: 'Deaths as share of confirmed cases' },
      { label: 'Recovery rate', value: (summary.recovered / Math.max(summary.cases, 1)) * 100, format: (v) => formatPercent(v, 2), icon: HeartPulse, hint: 'Recovered as share of confirmed cases' },
      { label: 'Infection rate', value: (summary.cases / Math.max(summary.population, 1)) * 100, format: (v) => formatPercent(v, 2), icon: ShieldCheck, hint: 'Share of population infected to date' },
      { label: 'Vaccination coverage', value: coverage, format: (v) => formatPercent(v, 2), icon: Syringe, hint: 'Dose-equivalents per population' },
      { label: 'Testing rate', value: testingRate, format: (v) => formatPercent(v, 2), icon: FlaskConical, hint: 'Tests per population' },
      { label: 'Critical ratio', value: criticalRatio, format: (v) => formatPercent(v, 2), icon: Timer, hint: 'Critical as share of active cases' },
      { label: 'Weekly change', value: prevWeekNew > 0 ? ((weeklyNew - prevWeekNew) / prevWeekNew) * 100 : 0, format: (v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`, icon: LineChartIcon, delta: weeklyNew - prevWeekNew, hint: 'New cases vs previous 7 days' },
      { label: 'Monthly change', value: prevMonthNew > 0 ? ((monthNew - prevMonthNew) / prevMonthNew) * 100 : 0, format: (v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`, icon: Percent, delta: monthNew - prevMonthNew, hint: 'New cases vs previous 30 days' },
    ]
  }, [summary, daily])

  const radarTop = useMemo(() => {
    const top = [...countries].sort((a, b) => b.cases - a.cases).slice(0, 6)
    const maxOf = (fn: (c: CountryStats) => number) => Math.max(...top.map((c) => fn(c)), 1)
    const maxPerM = maxOf((c) => c.casesPerOneMillion)
    const maxDeathPerM = maxOf((c) => c.deathsPerOneMillion)
    const maxVac = maxOf((c) => c.vaccinationRate ?? 0)
    const maxTestsPerM = maxOf((c) => c.testsPerOneMillion ?? 0)
    const maxCrit = maxOf((c) => c.critical)
    return top.map((c) => ({
      country: c.country,
      Cases: Math.round(((c.casesPerOneMillion ?? 0) / maxPerM) * 100),
      Deaths: Math.round(((c.deathsPerOneMillion ?? 0) / maxDeathPerM) * 100),
      Vaccinated: Math.round(((c.vaccinationRate ?? 0) / maxVac) * 100),
      Testing: Math.round(((c.testsPerOneMillion ?? 0) / maxTestsPerM) * 100),
      Critical: Math.round(((c.critical ?? 0) / maxCrit) * 100),
    }))
  }, [countries])

  const scatterData = useMemo(
    () =>
      countries
        .filter((c) => c.population > 0 && c.cases > 0)
        .map((c) => ({
          population: c.population,
          cases: c.cases,
          vaccinated: c.vaccinationRate ?? 0,
          country: c.country,
          flag: c.countryInfo.flag,
        })),
    [countries],
  )

  const heatmap = useMemo(() => {
    const days = timeline.slice(-84)
    if (days.length < 14) return { weeks: [], days: [] as string[], cells: [] as Array<{ week: number; day: number; value: number; label: string }> }
    const weeks: string[] = []
    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const cells: Array<{ week: number; day: number; value: number; label: string }> = []
    const dateToIndex = new Map<string, number>()
    days.forEach((p, i) => dateToIndex.set(p.date, i))

    for (let weekIdx = 0; weekIdx * 7 < days.length; weekIdx += 1) {
      const start = weekIdx * 7
      const end = Math.min(start + 7, days.length)
      const slice = days.slice(start, end)
      if (slice.length === 0) continue
      weeks.push(slice[0]?.date ?? '')
      for (let day = 0; day < 7; day += 1) {
        const point = slice[day]
        if (!point) {
          cells.push({ week: weekIdx, day, value: 0, label: '' })
          continue
        }
        const idx = dateToIndex.get(point.date) ?? 0
        const value = idx === 0 ? point.cases : Math.max(0, point.cases - (days[idx - 1]?.cases ?? 0))
        cells.push({ week: weekIdx, day, value: Math.round(value), label: point.date })
      }
    }
    return { weeks, days: daysOfWeek, cells }
  }, [timeline])

  const maxHeat = useMemo(() => Math.max(...heatmap.cells.map((c) => c.value), 1), [heatmap])

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Deep analysis" title="Analytics" description="Rates, severity profiles, distributions and spread patterns computed from the latest snapshot." />

      {summaryQuery.isError ? (
        <ErrorState />
      ) : (
        <>
          {rates.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rates.map((r, i) => (
                <RateCardView key={r.label} card={r} index={i} />
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ChartCard title="Severity comparison" description="Top countries normalised across five indicators (0–100)" exportName="severity-radar">
              {radarTop.length === 0 ? <Skeleton className="h-80 w-full" /> : (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarTop}>
                      <PolarGrid stroke={getChartColors().grid} />
                      <PolarAngleAxis dataKey="country" tick={{ fontSize: 11, fill: getChartColors().text }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      {['Cases', 'Deaths', 'Vaccinated', 'Testing', 'Critical'].map((key, i) => (
                        <Radar key={key} name={key} dataKey={key} stroke={SERIES_COLORS[i]} fill={SERIES_COLORS[i]} fillOpacity={0.18} strokeWidth={2} />
                      ))}
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <RechartsTooltip content={<ChartTooltip />} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard title="Population vs cases" description="Log-scale scatter · bubble colour = vaccination rate" exportName="population-vs-cases">
              {scatterData.length === 0 ? <Skeleton className="h-80 w-full" /> : (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 16, bottom: 8, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={getChartColors().grid} />
                      <XAxis dataKey="population" type="number" scale="log" domain={[1e4, 'auto']} tickFormatter={(v: number) => formatCompact(v)} tick={{ fontSize: 11, fill: getChartColors().text }} tickLine={false} axisLine={false} name="Population" />
                      <YAxis dataKey="cases" type="number" scale="log" domain={[1, 'auto']} tickFormatter={(v: number) => formatCompact(v)} tick={{ fontSize: 11, fill: getChartColors().text }} tickLine={false} axisLine={false} width={52} name="Cases" />
                      <ZAxis dataKey="vaccinated" range={[40, 400]} name="Vaccination %" />
                      <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} content={<ScatterTooltip />} />
                      <Scatter data={scatterData} fill="#6366f1" fillOpacity={0.7} isAnimationActive animationDuration={800} />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>
          </div>

          <ChartCard title="Weekly spread heatmap" description="New cases per day over the last 12 weeks · greener = lower, redder = higher" exportName="spread-heatmap">
            {heatmap.cells.length === 0 ? <Skeleton className="h-64 w-full" /> : (
              <div className="overflow-x-auto scrollbar-thin p-2">
                <div className="inline-grid min-w-[520px]" style={{ gridTemplateColumns: `auto repeat(${heatmap.weeks.length}, minmax(0, 1fr))` }}>
                  <div />
                  {heatmap.weeks.map((w) => (
                    <div key={w} className="pb-1 text-center text-[10px] text-muted-foreground">{formatDate(w, 'short')}</div>
                  ))}
                  {heatmap.days.map((dayName, d) => (
                    <HeatRow key={dayName} dayName={dayName} weekCount={heatmap.weeks.length} dayIndex={d} cells={heatmap.cells} maxHeat={maxHeat} />
                  ))}
                </div>
              </div>
            )}
          </ChartCard>
        </>
      )}
    </div>
  )
}

function HeatRow({ dayName, weekCount, dayIndex, cells, maxHeat }: { dayName: string; weekCount: number; dayIndex: number; cells: Array<{ week: number; day: number; value: number; label: string }>; maxHeat: number }) {
  return (
    <>
      <div className="flex items-center pr-2 text-[10px] font-medium text-muted-foreground">{dayName}</div>
      {Array.from({ length: weekCount }).map((_, w) => {
        const cell = cells.find((c) => c.week === w && c.day === dayIndex)
        const value = cell?.value ?? 0
        const color = value <= 0 ? 'hsl(var(--muted))' : severityColor((value / maxHeat) * 300)
        return (
          <div key={`${w}-${dayIndex}`} title={cell?.label ? `${formatDate(cell.label)}: ${formatFullNumber(value)}` : ''} className="m-0.5 h-7 rounded-md transition-transform hover:scale-110" style={{ background: color, opacity: value <= 0 ? 0.25 : 0.85 }} />
        )
      })}
    </>
  )
}

function ScatterTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: { country: string; flag: string; population: number; cases: number; vaccinated: number } }> }) {
  if (!active || !payload || payload.length === 0) return null
  const p = payload[0].payload
  const colors = getChartColors()
  return (
    <div className="rounded-xl border border-border px-3 py-2 text-xs shadow-soft" style={{ background: colors.tooltipBg, color: colors.tooltipText }}>
      <p className="mb-1 flex items-center gap-2 font-semibold"><img src={p.flag} alt="" className="h-3 w-4 rounded-sm" />{p.country}</p>
      <p>Population: {formatFullNumber(p.population)}</p>
      <p>Cases: {formatFullNumber(p.cases)}</p>
      <p>Vaccination: {formatPercent(p.vaccinated)}</p>
    </div>
  )
}

function RateCardView({ card, index }: { card: RateCard; index: number }) {
  const Icon = card.icon
  const isDelta = card.delta !== undefined
  const deltaTone = (card.delta ?? 0) >= 0 ? 'text-destructive' : 'text-success'
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
      <Card className="p-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Icon className="h-4 w-4" />
          <p className="text-xs font-semibold uppercase tracking-wide">{card.label}</p>
        </div>
        <p className="mt-2 font-display text-2xl font-semibold tabular-nums">{card.format(card.value)}</p>
        {isDelta && card.delta !== undefined ? (
          <p className={cn('mt-1 text-xs font-medium', deltaTone)}>{card.delta >= 0 ? '▲' : '▼'} {Math.abs(card.delta).toLocaleString()} vs last week</p>
        ) : null}
        <p className="mt-1 text-[11px] text-muted-foreground">{card.hint}</p>
      </Card>
    </motion.div>
  )
}
