import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Activity, ArrowLeft, BadgeDollarSign, Building2, Bug, FlaskConical, Heart, Hospital, MapPin, Moon, ShieldCheck, Skull, Syringe, TestTube, Users } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis, Legend } from 'recharts'
import { ChartCard } from '@/components/charts/chart-card'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/states'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ChartTooltip } from '@/components/shared/chart-tooltip'
import { SERIES_COLORS, formatAxisDate, getChartColors } from '@/components/charts/chart-theme'
import { get } from '@/lib/api'
import { formatFullNumber, formatPercent, formatDateTime } from '@/lib/utils'
import { useFavorites } from '@/hooks/use-favorites'
import { useDocumentTitle } from '@/hooks/use-hooks'
import { cn } from '@/lib/utils'
import type { CountryDetail, CountryStats } from '@/types'

export function CountryDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()

  const detailQuery = useQuery({
    queryKey: ['country', id],
    queryFn: () => get<CountryDetail>(`/countries/${encodeURIComponent(id)}`),
    staleTime: 10 * 60 * 1000,
    retry: false,
  })
  const countriesQuery = useQuery({ queryKey: ['countries'], queryFn: () => get<CountryStats[]>('/countries'), staleTime: 10 * 60 * 1000 })

  const detail = detailQuery.data
  const { has, toggleFavorite } = useFavorites()
  useDocumentTitle(detail?.country ?? 'Country')

  const nearby = useMemo(() => {
    if (!detail) return []
    const same = countriesQuery.data?.filter((c) => c.continent === detail.continent && c.country !== detail.country) ?? []
    return same.sort((a, b) => Math.abs(a.population - detail.population) - Math.abs(b.population - detail.population)).slice(0, 6)
  }, [detail, countriesQuery.data])

  if (detailQuery.isError) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft /> Back
        </Button>
        <ErrorState
          title="Country not found"
          description="We couldn’t find a country matching this identifier. It may have been renamed or merged."
          onRetry={() => void detailQuery.refetch()}
        />
      </div>
    )
  }

  const isFav = detail ? has(detail.country) : false
  const stats: Array<{ label: string; value: string | null; icon: typeof Bug; tone?: string }> = detail
    ? [
        { label: 'Total cases', value: formatFullNumber(detail.cases), icon: Bug },
        { label: 'New cases', value: formatFullNumber(detail.todayCases), icon: Activity },
        { label: 'Deaths', value: formatFullNumber(detail.deaths), icon: Skull },
        { label: 'Recovered', value: formatFullNumber(detail.recovered), icon: ShieldCheck },
        { label: 'Active', value: formatFullNumber(detail.active), icon: Users },
        { label: 'Critical', value: formatFullNumber(detail.critical), icon: Activity },
        { label: 'Vaccinations', value: detail.vaccinations ? formatFullNumber(detail.vaccinations) : null, icon: Syringe },
        { label: 'Tests', value: detail.tests ? formatFullNumber(detail.tests) : null, icon: TestTube },
      ]
    : []

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft /> Back
      </Button>

      {!detail ? (
        <DetailSkeleton />
      ) : (
        <>
          <PageHeader
            eyebrow={detail.continent}
            title={
              <span className="flex flex-wrap items-center gap-3">
                <img src={detail.countryInfo.flag} alt={`${detail.country} flag`} className="h-8 w-12 rounded-md object-cover shadow-md" />
                {detail.country}
              </span>
            }
            description={`Updated ${formatDateTime(detail.updated)} · ISO ${detail.countryInfo.iso3 ?? '—'}`}
            actions={
              <>
                <Button variant="outline" onClick={() => toggleFavorite(detail.country)} className={cn(isFav && 'border-amber-500/50 text-amber-500')}>
                  <Heart className={cn('h-4 w-4', isFav && 'fill-current')} />
                  {isFav ? 'Favorited' : 'Favorite'}
                </Button>
                <Button asChild>
                  <Link to="/map">Open in map</Link>
                </Button>
              </>
            }
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s, i) => {
              const Icon = s.icon
              return (
                <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Card className="p-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Icon className="h-3.5 w-3.5" />
                      <p className="text-[11px] font-semibold uppercase tracking-wide">{s.label}</p>
                    </div>
                    <p className="mt-2 font-display text-xl font-semibold tabular-nums">{s.value ?? '—'}</p>
                  </Card>
                </motion.div>
              )
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <ChartCard title="Historical trend" description="Cumulative cases, deaths and recoveries · last 90 days" exportName={`${detail.country}-historical`}>
                <TrendChart historical={detail.historical} />
              </ChartCard>
            </div>

            <div className="space-y-6">
              <Card className="p-5">
                <h3 className="mb-3 font-display text-sm font-semibold">Country facts</h3>
                <div className="space-y-2.5">
                  <FactRow icon={Building2} label="Capital" value={detail.capital ?? '—'} />
                  <FactRow icon={MapPin} label="Region" value={detail.region ?? detail.continent} />
                  <FactRow icon={Users} label="Population" value={formatFullNumber(detail.population)} />
                  <FactRow icon={BadgeDollarSign} label="GDP" value={detail.gdp ? `$${detail.gdp.toFixed(2)}T` : '—'} />
                  <FactRow icon={Hospital} label="Hospital beds / 1k" value={detail.hospitalBedsPerThousand?.toFixed(1) ?? '—'} />
                  <FactRow icon={Moon} label="Life expectancy" value={detail.lifeExpectancy ? `${detail.lifeExpectancy} yrs` : '—'} />
                  <FactRow icon={FlaskConical} label="Cases / 1M" value={formatFullNumber(detail.casesPerOneMillion)} />
                  <FactRow icon={Activity} label="Vaccination rate" value={detail.vaccinationRate === null ? '—' : formatPercent(detail.vaccinationRate)} />
                </div>
              </Card>

              <Card className="p-5">
                <h3 className="mb-3 font-display text-sm font-semibold">Nearby countries</h3>
                {nearby.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No comparable countries found.</p>
                ) : (
                  <div className="space-y-2">
                    {nearby.map((c) => (
                      <Link key={c.country} to={`/countries/${c.countryInfo.iso3 ?? c.country}`} className="flex items-center gap-3 rounded-xl border border-border/60 p-2.5 transition-colors hover:bg-muted/40">
                        <img src={c.countryInfo.flag} alt="" className="h-4 w-6 rounded-sm object-cover" loading="lazy" />
                        <span className="flex-1 text-sm font-medium">{c.country}</span>
                        <span className="text-xs tabular-nums text-muted-foreground">{formatFullNumber(c.cases)}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function TrendChart({ historical }: { historical: CountryDetail['historical'] }) {
  if (historical.length === 0) return <Skeleton className="h-64 w-full" />
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={historical} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="trendCases" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={getChartColors().grid} />
          <XAxis dataKey="date" tickFormatter={formatAxisDate} tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} />
          <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(0)}k` : String(v))} />
          <RechartsTooltip content={<ChartTooltip />} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Area type="monotone" dataKey="cases" name="Cases" stroke={SERIES_COLORS[0]} strokeWidth={2} fill="url(#trendCases)" animationDuration={800} />
          <Area type="monotone" dataKey="recovered" name="Recovered" stroke={SERIES_COLORS[2]} strokeWidth={2} fill="transparent" animationDuration={800} />
          <Area type="monotone" dataKey="deaths" name="Deaths" stroke={SERIES_COLORS[4]} strokeWidth={2} fill="transparent" animationDuration={800} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function FactRow({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="text-muted-foreground">{label}</span>
      <span className="ml-auto font-medium tabular-nums">{value}</span>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-12" />
        <Skeleton className="h-8 w-48" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Skeleton className="h-72 w-full xl:col-span-2" />
        <Skeleton className="h-72 w-full" />
      </div>
    </div>
  )
}
