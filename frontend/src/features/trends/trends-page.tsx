import { useQuery } from '@tanstack/react-query'
import { Download, Play } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '@/components/charts/chart-card'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/states'
import { ChartTooltip } from '@/components/shared/chart-tooltip'
import { SERIES_COLORS, formatAxisDate, getChartColors } from '@/components/charts/chart-theme'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { get } from '@/lib/api'
import { historicalToCsv } from '@/lib/export'
import { formatFullNumber, formatDate } from '@/lib/utils'
import { useDebounce } from '@/hooks/use-hooks'
import { useDocumentTitle } from '@/hooks/use-hooks'
import { toast } from '@/store/toast'
import type { CountryStats, ForecastPoint, HistoricalSeries } from '@/types'

type MetricKey = 'cases' | 'deaths' | 'recovered'
type Mode = 'cumulative' | 'daily'

const RANGES = [
  { label: '7 days', days: 7 },
  { label: '30 days', days: 30 },
  { label: '90 days', days: 90 },
  { label: '1 year', days: 365 },
]

const METRIC_COLORS: Record<MetricKey, string> = {
  cases: SERIES_COLORS[0],
  deaths: SERIES_COLORS[4],
  recovered: SERIES_COLORS[2],
}

export function TrendsPage() {
  useDocumentTitle('Trends')
  const [range, setRange] = useState(90)
  const [scope, setScope] = useState('global')
  const [metric, setMetric] = useState<MetricKey>('cases')
  const [mode, setMode] = useState<Mode>('daily')
  const [window, setWindow] = useState([0, 100])
  const [playing, setPlaying] = useState(false)
  const debouncedWindow = useDebounce(window, 200)

  const countriesQuery = useQuery({ queryKey: ['countries'], queryFn: () => get<CountryStats[]>('/countries'), staleTime: 10 * 60 * 1000 })

  const scopeLabel = scope === 'global' ? 'global' : scope
  const historyQuery = useQuery({
    queryKey: ['historical', scopeLabel, range],
    queryFn: () => get<HistoricalSeries[]>(`/historical?scope=${encodeURIComponent(scope)}&lastdays=${range}`),
    staleTime: 10 * 60 * 1000,
    enabled: scope === 'global' || Boolean(scope),
  })
  const forecastQuery = useQuery({
    queryKey: ['forecast', scopeLabel, range],
    queryFn: () => get<ForecastPoint[]>(`/forecast?scope=${encodeURIComponent(scope)}&lastdays=${range}`),
    staleTime: 10 * 60 * 1000,
    enabled: mode === 'daily' && metric === 'cases' && scope === 'global',
  })

  const timeline = useMemo(() => historyQuery.data?.[0]?.timeline ?? [], [historyQuery.data])

  const daily = useMemo(() => {
    if (mode === 'cumulative') return timeline
    return timeline.map((p, i) => {
      const prev = timeline[i - 1]
      return {
        date: p.date,
        cases: i === 0 ? p.cases : Math.max(0, p.cases - (prev?.cases ?? 0)),
        deaths: i === 0 ? p.deaths : Math.max(0, p.deaths - (prev?.deaths ?? 0)),
        recovered: i === 0 ? p.recovered : Math.max(0, p.recovered - (prev?.recovered ?? 0)),
      }
    })
  }, [timeline, mode])

  // Animated timeline playback
  useEffect(() => {
    if (!playing) return
    const step = Math.max(1, Math.round(daily.length / 120))
    const timer = setInterval(() => {
      setWindow((prev) => {
        const nextEnd = prev[1] + step
        if (nextEnd >= 100) {
          setPlaying(false)
          return [0, 100]
        }
        return [prev[0], nextEnd]
      })
    }, 90)
    return () => clearInterval(timer)
  }, [playing, daily.length])

  const visible = useMemo(() => {
    if (daily.length === 0) return []
    const start = Math.round((debouncedWindow[0] / 100) * (daily.length - 1))
    const end = Math.round((debouncedWindow[1] / 100) * (daily.length - 1))
    return daily.slice(start, end + 1)
  }, [daily, debouncedWindow])

  const forecastData = useMemo(() => {
    const points = forecastQuery.data ?? []
    const lastVisible = visible.length > 0 ? new Date(visible[visible.length - 1].date) : null
    const predicted = lastVisible
      ? points.filter((p) => p.predicted !== null && new Date(p.date) > lastVisible)
      : points.filter((p) => p.predicted !== null)
    return [...visible.map((p) => ({ date: p.date, actual: p[metric] as number, predicted: null as number | null })), ...predicted]
  }, [forecastQuery.data, visible, metric])

  const totalInView = visible.reduce((a, p) => a + p[metric], 0)
  const peak = visible.reduce((max, p) => Math.max(max, p[metric]), 0)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Time series"
        title="Trends"
        description="Explore how the pandemic has evolved over time — cumulative or daily figures, with a forecast."
        actions={
          <Button variant="outline" onClick={() => { if (!historyQuery.data || historyQuery.data.length === 0) { toast('Nothing to export', { description: 'Historical data is not loaded yet.', variant: 'info' }); return } historicalToCsv(historyQuery.data); toast('Exported', { description: 'Historical data exported to CSV', variant: 'success' }) }}>
            <Download /> CSV
          </Button>
        }
      />

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
            <TabsList>
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="cumulative">Cumulative</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-1 rounded-xl bg-muted p-1">
            {RANGES.map((r) => (
              <button
                key={r.days}
                onClick={() => setRange(r.days)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${range === r.days ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <Select value={scope} onValueChange={setScope}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Scope" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="global">🌍 Global</SelectItem>
              {(countriesQuery.data ?? []).slice(0, 200).map((c) => (
                <SelectItem key={c.country} value={c.country}>{c.country}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Tabs value={metric} onValueChange={(v) => setMetric(v as MetricKey)}>
            <TabsList>
              <TabsTrigger value="cases">Cases</TabsTrigger>
              <TabsTrigger value="deaths">Deaths</TabsTrigger>
              <TabsTrigger value="recovered">Recovered</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </Card>

      {historyQuery.isError ? (
        <ErrorState onRetry={() => void historyQuery.refetch()} />
      ) : (
        <>
          <ChartCard
            title={mode === 'daily' ? `Daily ${metric}` : `Cumulative ${metric}`}
            description={`${scopeLabel === 'global' ? 'Global' : scope} · ${range} day${range > 1 ? 's' : ''}${mode === 'daily' ? ' · rolling daily increments' : ''}`}
            exportName={`trends-${scopeLabel}-${metric}-${range}`}
          >
            {visible.length === 0 ? (
              <Skeleton className="h-80 w-full" />
            ) : (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {metric === 'cases' && mode === 'daily' && forecastQuery.data && scope === 'global' ? (
                    <ComposedChart data={forecastData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={METRIC_COLORS.cases} stopOpacity={0.32} />
                          <stop offset="100%" stopColor={METRIC_COLORS.cases} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={getChartColors().grid} />
                      <XAxis dataKey="date" tickFormatter={formatAxisDate} tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} />
                      <YAxis tickLine={false} axisLine={false} width={46} tickFormatter={fmtAxis} />
                      <RechartsTooltip content={<ChartTooltip />} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                      <Area type="monotone" dataKey="actual" name="Actual" stroke={METRIC_COLORS.cases} strokeWidth={2.5} fill="url(#forecastGrad)" animationDuration={800} />
                      <Line type="monotone" dataKey="predicted" name="Forecast" stroke="#f43f5e" strokeWidth={2.5} strokeDasharray="6 4" dot={false} animationDuration={800} />
                    </ComposedChart>
                  ) : (
                    <AreaChart data={visible} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={METRIC_COLORS[metric]} stopOpacity={0.32} />
                          <stop offset="100%" stopColor={METRIC_COLORS[metric]} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={getChartColors().grid} />
                      <XAxis dataKey="date" tickFormatter={formatAxisDate} tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} />
                      <YAxis tickLine={false} axisLine={false} width={46} tickFormatter={fmtAxis} />
                      <RechartsTooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey={metric} stroke={METRIC_COLORS[metric]} strokeWidth={2.5} fill="url(#forecastGrad)" animationDuration={800} />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Timeline scrubber</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  In view: <strong className="text-foreground">{formatFullNumber(totalInView)}</strong> total · peak <strong className="text-foreground">{formatFullNumber(peak)}</strong>
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (playing) {
                    setPlaying(false)
                    return
                  }
                  if (window[1] >= 100) setWindow([0, 0])
                  setPlaying(true)
                }}
              >
                <Play className="h-3.5 w-3.5" /> {playing ? 'Pause' : 'Play'}
              </Button>
            </div>
            <Slider value={window} min={0} max={100} step={1} onValueChange={(v) => { setPlaying(false); setWindow(v) }} aria-label="Timeline range" />
            <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
              <span>{daily[0] ? formatDate(daily[0].date) : '—'}</span>
              <span>{daily[daily.length - 1] ? formatDate(daily[daily.length - 1].date) : '—'}</span>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}

function fmtAxis(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`
  return String(v)
}
