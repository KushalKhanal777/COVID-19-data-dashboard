import { useQuery } from '@tanstack/react-query'
import { Download, Globe2, Syringe } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '@/components/charts/chart-card'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/states'
import { ChartTooltip } from '@/components/shared/chart-tooltip'
import { SERIES_COLORS, formatAxisDate, getChartColors } from '@/components/charts/chart-theme'
import { MetricCard } from '@/components/charts/metric-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { get } from '@/lib/api'
import { exportCsv } from '@/lib/export'
import { formatFullNumber, formatPercent } from '@/lib/utils'
import { useDocumentTitle } from '@/hooks/use-hooks'
import { toast } from '@/store/toast'
import type { CountryStats, GlobalSummary, VaccineCoveragePoint } from '@/types'

export function VaccinationPage() {
  useDocumentTitle('Vaccination')
  const [range, setRange] = useState(90)

  const summaryQuery = useQuery({ queryKey: ['summary'], queryFn: () => get<GlobalSummary>('/summary'), staleTime: 10 * 60 * 1000 })
  const timelineQuery = useQuery({ queryKey: ['vaccine-timeline', range], queryFn: () => get<VaccineCoveragePoint[]>(`/vaccines/timeline?lastdays=${range}`), staleTime: 10 * 60 * 1000 })
  const countriesQuery = useQuery({ queryKey: ['vaccines'], queryFn: () => get<CountryStats[]>('/vaccines'), staleTime: 10 * 60 * 1000 })

  const summary = summaryQuery.data
  const timeline = useMemo(() => timelineQuery.data ?? [], [timelineQuery.data])
  const countries = useMemo(() => countriesQuery.data ?? [], [countriesQuery.data])

  const timelineData = useMemo(
    () => timeline.map((p) => ({ date: p.date, total: p.total, daily: p.total - (timeline[Math.max(0, timeline.indexOf(p) - 1)]?.total ?? 0) })),
    [timeline],
  )

  const ranking = useMemo(() => [...countries].sort((a, b) => (b.vaccinations ?? 0) - (a.vaccinations ?? 0)).slice(0, 15), [countries])

  const coverage = summary && summary.vaccinations !== null && summary.population > 0 ? (summary.vaccinations / summary.population) * 100 : null
  const totalVacc = summary?.vaccinations ?? null

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Immunisation"
        title="Vaccination"
        description="Global vaccination progress, coverage rates and country rankings."
        actions={
          <Button variant="outline" onClick={() => { if (ranking.length === 0) { toast('Nothing to export', { description: 'Vaccination data is not loaded yet.', variant: 'info' }); return } exportCsv(`vaccination-ranking-${new Date().toISOString().slice(0, 10)}.csv`, ranking.map((c) => ({ Country: c.country, Doses: c.vaccinations ?? 0, Rate: c.vaccinationRate === null ? '' : c.vaccinationRate.toFixed(2), Population: c.population }))); toast('Exported', { description: 'Vaccination ranking exported to CSV', variant: 'success' }) }}>
            <Download /> CSV
          </Button>
        }
      />

      {summaryQuery.isError ? (
        <ErrorState />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Total doses" value={totalVacc} icon={Syringe} tone="info" loading={summaryQuery.isLoading} sub="administered worldwide" />
            <MetricCard label="Coverage" value={coverage} format={(v) => formatPercent(v)} icon={Globe2} tone="primary" loading={summaryQuery.isLoading} sub="of global population" />
            <MetricCard label="Goal progress" value={coverage !== null ? (coverage / 200) * 100 : null} format={(v) => `${v.toFixed(1)}%`} icon={Syringe} tone="success" loading={summaryQuery.isLoading} sub="toward 2 doses per person" />
            <MetricCard label="Countries reporting" value={countries.length} icon={Globe2} tone="success" loading={summaryQuery.isLoading} sub="with vaccination data" />
          </div>

          <Card className="p-5">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Global coverage</p>
                <p className="mt-0.5 text-sm text-muted-foreground">Dose-equivalents administered per population — tracking toward herd-immunity scale.</p>
              </div>
              <div className="text-right">
                <p className="font-display text-2xl font-semibold tabular-nums">{coverage === null ? '—' : formatPercent(coverage)}</p>
                <p className="text-[11px] text-muted-foreground">of {formatFullNumber(summary?.population ?? 0)} people</p>
              </div>
            </div>
            <Progress value={Math.min(coverage ?? 0, 200)} className="h-3" />
          </Card>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ChartCard title="Vaccination timeline" description={`Doses administered over the last ${range} days`} exportName="vaccine-timeline" actions={<RangeTabs range={range} setRange={setRange} />}>
              {timelineData.length === 0 ? <Skeleton className="h-80 w-full" /> : (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timelineData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="vacGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={getChartColors().grid} />
                      <XAxis dataKey="date" tickFormatter={formatAxisDate} tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} />
                      <YAxis tickLine={false} axisLine={false} width={52} tickFormatter={compactAxis} />
                      <RechartsTooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey="total" name="Total doses" stroke="#22d3ee" strokeWidth={2.5} fill="url(#vacGrad)" animationDuration={900} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard title="Top vaccinated countries" description="By total doses administered" exportName="vaccine-ranking">
              {ranking.length === 0 ? <Skeleton className="h-80 w-full" /> : (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ranking} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={getChartColors().grid} />
                      <XAxis type="number" tickFormatter={compactAxis} tickLine={false} axisLine={false} />
                      <YAxis type="category" dataKey="country" width={110} tickLine={false} axisLine={false} />
                      <RechartsTooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.3)' }} />
                      <Bar dataKey="vaccinations" name="Doses" radius={[0, 8, 8, 0]} barSize={14} animationDuration={900}>
                        {ranking.map((_, i) => <Cell key={i} fill={SERIES_COLORS[i % SERIES_COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>
          </div>

          <Card className="p-5">
            <h3 className="mb-4 font-display text-sm font-semibold">Coverage ranking</h3>
            {countries.length === 0 ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                {ranking.map((c, i) => (
                  <div key={c.country} className="flex items-center gap-3 rounded-xl border border-border/60 p-3 transition-colors hover:bg-muted/30">
                    <span className="w-6 text-center text-xs font-semibold text-muted-foreground">#{i + 1}</span>
                    <img src={c.countryInfo.flag} alt="" className="h-4 w-6 rounded-sm object-cover" loading="lazy" />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{c.country}</span>
                    {c.vaccinationRate !== null ? <Badge variant={c.vaccinationRate > 100 ? 'success' : c.vaccinationRate > 60 ? 'info' : 'warning'}>{formatPercent(c.vaccinationRate)}</Badge> : <span className="text-xs text-muted-foreground">—</span>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  )
}

function RangeTabs({ range, setRange }: { range: number; setRange: (r: number) => void }) {
  return (
    <Tabs value={String(range)} onValueChange={(v) => setRange(Number(v))}>
      <TabsList className="h-8">
        <TabsTrigger value="30" className="px-2 text-xs">30</TabsTrigger>
        <TabsTrigger value="90" className="px-2 text-xs">90</TabsTrigger>
        <TabsTrigger value="365" className="px-2 text-xs">1Y</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

function compactAxis(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}B`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`
  return String(v)
}
