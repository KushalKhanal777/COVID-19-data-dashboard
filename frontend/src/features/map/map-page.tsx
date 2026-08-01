import { useQuery } from '@tanstack/react-query'
import { Bug, Layers, Skull } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/states'
import { WorldMap } from '@/components/map/world-map'
import { Card } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { get } from '@/lib/api'
import { formatFullNumber, formatPercent } from '@/lib/utils'
import { useDocumentTitle } from '@/hooks/use-hooks'
import type { CountryStats } from '@/types'

export function MapPage() {
  useDocumentTitle('Map')
  const navigate = useNavigate()
  const [metric, setMetric] = useState<'casesPerHundredThousand' | 'deathsPerHundredThousand'>('casesPerHundredThousand')
  const [maxMetric, setMaxMetric] = useState(300)

  const { data: countries = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['countries'],
    queryFn: () => get<CountryStats[]>('/countries'),
    staleTime: 10 * 60 * 1000,
  })

  const hotspots = [...countries].sort((a, b) => (b[metric] ?? 0) - (a[metric] ?? 0)).slice(0, 10)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Geospatial"
        title="Interactive map"
        description="Circle size reflects case volume; colour reflects severity density. Click any country to drill in."
      />

      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <>
          <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tabs value={metric} onValueChange={(v) => setMetric(v as typeof metric)}>
                <TabsList>
                  <TabsTrigger value="casesPerHundredThousand">
                    <Bug className="mr-1.5 h-3.5 w-3.5" /> Cases / 100k
                  </TabsTrigger>
                  <TabsTrigger value="deathsPerHundredThousand">
                    <Skull className="mr-1.5 h-3.5 w-3.5" /> Deaths / 100k
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="flex w-full items-center gap-3 sm:w-80">
                <Layers className="h-4 w-4 shrink-0 text-muted-foreground" />
                <Slider value={[maxMetric]} min={50} max={1000} step={25} onValueChange={(v) => setMaxMetric(v[0] ?? 300)} aria-label="Severity threshold" />
                <span className="w-14 shrink-0 text-right text-xs tabular-nums text-muted-foreground">≥ {maxMetric}</span>
              </div>
            </div>
          </Card>

          {isLoading ? (
            <Skeleton className="h-[520px] w-full rounded-xl" />
          ) : (
            <WorldMap countries={countries} metric={metric} maxMetric={maxMetric} onCountryClick={(c) => navigate(`/countries/${c.countryInfo.iso3 ?? c.country}`)} />
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
            {hotspots.map((c, i) => (
              <button key={c.country} onClick={() => navigate(`/countries/${c.countryInfo.iso3 ?? c.country}`)} className="surface group p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-glow">
                <div className="flex items-center justify-between">
                  <img src={c.countryInfo.flag} alt="" className="h-4 w-6 rounded-sm object-cover" loading="lazy" />
                  <span className="text-[11px] font-semibold text-muted-foreground">#{i + 1}</span>
                </div>
                <p className="mt-2 truncate text-sm font-semibold">{c.country}</p>
                <p className="font-display text-lg font-semibold tabular-nums">{formatFullNumber(c[metric] ?? 0)}</p>
                <p className="text-[11px] text-muted-foreground">
                  {metric === 'casesPerHundredThousand' ? `${formatFullNumber(c.cases)} cases` : `${formatFullNumber(c.deaths)} deaths`} · vac {c.vaccinationRate === null ? '—' : formatPercent(c.vaccinationRate)}
                </p>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
