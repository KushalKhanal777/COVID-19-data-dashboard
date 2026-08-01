import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Activity, BrainCircuit, Bug, HeartPulse, Newspaper, Skull, Syringe, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '@/components/charts/chart-card'
import { MetricCard, type MetricTone } from '@/components/charts/metric-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { ChartTooltip } from '@/components/shared/chart-tooltip'
import { SERIES_COLORS, formatAxisDate, getChartColors } from '@/components/charts/chart-theme'
import { get } from '@/lib/api'
import { formatFullNumber, formatPercent, formatDateTime } from '@/lib/utils'
import { useOnline } from '@/hooks/use-hooks'
import { useDocumentTitle } from '@/hooks/use-hooks'
import type { CountryStats, GlobalSummary, HistoricalSeries, Insight, NewsArticle } from '@/types'

function toDaily(series: HistoricalPointLike[]): number[] {
  return series.map((p, i) => (i === 0 ? p.cases : Math.max(0, p.cases - (series[i - 1]?.cases ?? 0))))
}
interface HistoricalPointLike {
  date: string
  cases: number
  deaths: number
  recovered: number
}

const INSIGHT_TONE: Record<Insight['kind'], { badge: 'success' | 'destructive' | 'warning' | 'info'; icon: LucideIcon; text: string }> = {
  positive: { badge: 'success', icon: HeartPulse, text: 'text-success' },
  negative: { badge: 'destructive', icon: Activity, text: 'text-destructive' },
  neutral: { badge: 'warning', icon: Activity, text: 'text-warning' },
  info: { badge: 'info', icon: BrainCircuit, text: 'text-info' },
}

export function DashboardPage() {
  useDocumentTitle('Dashboard')
  const online = useOnline()

  const summaryQuery = useQuery({ queryKey: ['summary'], queryFn: () => get<GlobalSummary>('/summary'), staleTime: 10 * 60 * 1000 })
  const countriesQuery = useQuery({ queryKey: ['countries'], queryFn: () => get<CountryStats[]>('/countries'), staleTime: 10 * 60 * 1000 })
  const historyQuery = useQuery({ queryKey: ['historical', 'global', 30], queryFn: () => get<HistoricalSeries[]>('/historical?scope=global&lastdays=30'), staleTime: 10 * 60 * 1000 })
  const insightsQuery = useQuery({ queryKey: ['insights'], queryFn: () => get<Insight[]>('/insights'), staleTime: 10 * 60 * 1000 })
  const newsQuery = useQuery({ queryKey: ['news', 4], queryFn: () => get<NewsArticle[]>('/news?max=4'), staleTime: 10 * 60 * 1000 })

  const loading = summaryQuery.isLoading && !summaryQuery.data
  const summary = summaryQuery.data
  const countries = countriesQuery.data ?? []
  const history = historyQuery.data?.[0]?.timeline ?? []
  const insights = insightsQuery.data ?? []
  const news = newsQuery.data ?? []

  const daily = toDaily(history)
  const dailyActive = history.map((p) => Math.max(0, p.cases - p.recovered - p.deaths))
  const dailyDeaths = history.map((p, i) => (i === 0 ? p.deaths : Math.max(0, p.deaths - (history[i - 1]?.deaths ?? 0))))

  const dailySeries = history.map((p, i) => ({ date: p.date, cases: daily[i] ?? 0 }))
  const sparkDaily = history.map((_, i) => ({ value: daily[i] ?? 0 }))
  const activeSeries = history.map((p, i) => ({ date: p.date, value: dailyActive[i] ?? 0 }))
  const deathsSeries = history.map((p, i) => ({ date: p.date, value: dailyDeaths[i] ?? 0 }))
  const recoveredSeries = history.map((p) => ({ date: p.date, value: p.recovered }))

  const topCountries = [...countries].sort((a, b) => b.cases - a.cases).slice(0, 10)
  const pieData = summary
    ? [
        { name: 'Recovered', value: summary.recovered },
        { name: 'Active', value: summary.active },
        { name: 'Deaths', value: summary.deaths },
        { name: 'Critical', value: summary.critical },
      ]
    : []

  const metrics: Array<{ label: string; value: number | null; icon: LucideIcon; tone: MetricTone; delta: number | null; spark: Array<{ value: number }> }> = [
    { label: 'Total cases', value: summary?.cases ?? null, icon: Bug, tone: 'primary', delta: summary?.todayCases ?? null, spark: sparkDaily },
    { label: 'Active cases', value: summary?.active ?? null, icon: Activity, tone: 'warning', delta: null, spark: activeSeries },
    { label: 'Recovered', value: summary?.recovered ?? null, icon: HeartPulse, tone: 'success', delta: summary?.todayRecovered ?? null, spark: recoveredSeries },
    { label: 'Deaths', value: summary?.deaths ?? null, icon: Skull, tone: 'destructive', delta: summary?.todayDeaths ?? null, spark: deathsSeries },
    { label: 'Critical', value: summary?.critical ?? null, icon: Activity, tone: 'destructive', delta: null, spark: sparkDaily.slice(-14) },
    { label: "Today's cases", value: summary?.todayCases ?? null, icon: Bug, tone: 'warning', delta: null, spark: sparkDaily.slice(-14) },
    { label: "Today's deaths", value: summary?.todayDeaths ?? null, icon: Skull, tone: 'destructive', delta: null, spark: deathsSeries.slice(-14) },
    { label: 'Vaccinations', value: summary?.vaccinations ?? null, icon: Syringe, tone: 'info', delta: null, spark: sparkDaily.slice(-14) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="COVID-19 Analytics"
        description={summary ? `Global snapshot updated ${formatDateTime(summary.updated)} · ${summary.affectedCountries.toLocaleString()} affected countries.` : 'Loading the latest global snapshot…'}
        actions={
          <Button asChild variant="outline">
            <Link to="/map">
              <Syringe className="hidden sm:inline" />
              View map
            </Link>
          </Button>
        }
      />

      {!online ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          You’re offline — showing the last cached snapshot. Data will refresh automatically when you reconnect.
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((m, i) => (
          <MetricCard key={m.label} {...m} loading={loading} delay={i * 0.05} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard title="Daily new cases" description="Confirmed cases per day, last 30 days" exportName="daily-cases" className="h-full">
            {history.length === 0 ? (
              <DashboardChartSkeleton />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dailySeries} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="casesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={getChartColors().grid} />
                  <XAxis dataKey="date" tickFormatter={formatAxisDate} tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
                  <YAxis tickLine={false} axisLine={false} width={46} tickFormatter={(v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))} />
                  <RechartsTooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="cases" stroke="#6366f1" strokeWidth={2.5} fill="url(#casesGrad)" animationDuration={900} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        <ChartCard title="Case distribution" description="Recovered vs active vs deaths" exportName="case-distribution" className="h-full">
          {pieData.length === 0 ? (
            <DashboardChartSkeleton />
          ) : (
            <div className="flex h-[300px] items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={100} paddingAngle={3} animationDuration={900}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={SERIES_COLORS[i % SERIES_COLORS.length]} stroke="transparent" />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ChartCard title="Top affected countries" description="By total confirmed cases" exportName="top-countries" className="xl:col-span-2">
          {topCountries.length === 0 ? (
            <DashboardChartSkeleton />
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={topCountries} layout="vertical" margin={{ top: 4, right: 24, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={getChartColors().grid} />
                <XAxis type="number" tickFormatter={(v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(0)}k` : String(v))} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="country" width={120} tickLine={false} axisLine={false} />
                <RechartsTooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.3)' }} />
                <Bar dataKey="cases" fill="#6366f1" radius={[0, 8, 8, 0]} animationDuration={900} barSize={16}>
                  {topCountries.map((_, i) => (
                    <Cell key={i} fill={SERIES_COLORS[i % SERIES_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BrainCircuit className="h-4 w-4" />
              </div>
              <h3 className="font-display text-sm font-semibold">AI insights</h3>
            </div>
            <div className="space-y-2.5">
              {insightsQuery.isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : insights.length === 0 ? (
                <p className="text-sm text-muted-foreground">No insights available yet.</p>
              ) : (
                insights.slice(0, 5).map((insight, i) => {
                  const meta = INSIGHT_TONE[insight.kind]
                  const Icon = meta.icon
                  return (
                    <motion.div key={insight.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="flex gap-3 rounded-xl border border-border/60 bg-muted/30 p-3">
                      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${meta.text}`} />
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-sm font-medium">
                          {insight.title}
                          <Badge variant={meta.badge} className="hidden sm:inline-flex">{insight.kind}</Badge>
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{insight.detail}</p>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Newspaper className="h-4 w-4" />
              </div>
              <h3 className="font-display text-sm font-semibold">Latest headlines</h3>
              <Button asChild variant="ghost" size="sm" className="ml-auto h-7 px-2 text-xs">
                <Link to="/news">View all</Link>
              </Button>
            </div>
            <div className="space-y-2.5">
              {newsQuery.isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : news.length === 0 ? (
                <p className="text-sm text-muted-foreground">No headlines available.</p>
              ) : (
                news.map((n) => (
                  <a key={n.url} href={n.url} target="_blank" rel="noopener noreferrer" className="group flex gap-3 rounded-xl border border-border/60 p-2.5 transition-colors hover:bg-muted/40">
                    {n.image ? <img src={n.image} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" loading="lazy" /> : <div className="h-14 w-20 shrink-0 rounded-lg bg-muted" />}
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-medium leading-snug transition-colors group-hover:text-primary">{n.title}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">{n.source}</p>
                    </div>
                  </a>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MiniStat label="Cases per million" value={summary ? formatFullNumber(summary.casesPerOneMillion) : '—'} />
        <MiniStat label="Deaths per million" value={summary ? formatFullNumber(summary.deathsPerOneMillion) : '—'} />
        <MiniStat label="Vaccination coverage" value={summary ? formatPercent((summary.vaccinations ?? 0) / Math.max(summary.population, 1) * 100) : '—'} />
      </div>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1.5 font-display text-xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}

function DashboardChartSkeleton() {
  return (
    <div className="space-y-2 p-4">
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}
