import { useMemo } from 'react'
import { CartesianGrid, Bar, BarChart, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis, Legend } from 'recharts'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ChartTooltip } from '@/components/shared/chart-tooltip'
import { SERIES_COLORS, getChartColors } from '@/components/charts/chart-theme'
import { formatFullNumber, formatPercent } from '@/lib/utils'
import type { CountryStats } from '@/types'

interface CompareDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  countries: CountryStats[]
}

export function CompareDialog({ open, onOpenChange, countries }: CompareDialogProps) {
  const chartData = useMemo(() => {
    const metrics = [
      { key: 'cases', label: 'Cases' },
      { key: 'deaths', label: 'Deaths' },
      { key: 'recovered', label: 'Recovered' },
      { key: 'active', label: 'Active' },
    ] as const
    return metrics.map((m) => ({
      metric: m.label,
      ...Object.fromEntries(countries.map((c) => [c.country, c[m.key]])),
    }))
  }, [countries])

  const comparisonRows = useMemo(() => {
    if (countries.length === 0) return []
    const rows: Array<{ label: string; values: Record<string, string> }> = [
      { label: 'Total cases', values: Object.fromEntries(countries.map((c) => [c.country, formatFullNumber(c.cases)])) },
      { label: 'New cases', values: Object.fromEntries(countries.map((c) => [c.country, formatFullNumber(c.todayCases)])) },
      { label: 'Deaths', values: Object.fromEntries(countries.map((c) => [c.country, formatFullNumber(c.deaths)])) },
      { label: 'Recovered', values: Object.fromEntries(countries.map((c) => [c.country, formatFullNumber(c.recovered)])) },
      { label: 'Active', values: Object.fromEntries(countries.map((c) => [c.country, formatFullNumber(c.active)])) },
      { label: 'Tests', values: Object.fromEntries(countries.map((c) => [c.country, formatFullNumber(c.tests)])) },
      { label: 'Cases / 1M', values: Object.fromEntries(countries.map((c) => [c.country, formatFullNumber(c.casesPerOneMillion)])) },
      { label: 'Deaths / 1M', values: Object.fromEntries(countries.map((c) => [c.country, formatFullNumber(c.deathsPerOneMillion)])) },
      { label: 'Vaccinated', values: Object.fromEntries(countries.map((c) => [c.country, c.vaccinationRate === null ? '—' : formatPercent(c.vaccinationRate)])) },
      { label: 'Population', values: Object.fromEntries(countries.map((c) => [c.country, formatFullNumber(c.population)])) },
    ]
    return rows
  }, [countries])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Country comparison</DialogTitle>
          <DialogDescription>Comparing {countries.map((c) => c.country).join(' vs ') || '…'}</DialogDescription>
        </DialogHeader>

        {countries.length >= 2 ? (
          <>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={getChartColors().grid} />
                  <XAxis dataKey="metric" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={46} tickFormatter={(v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(0)}k` : String(v))} />
                  <RechartsTooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.3)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  {countries.map((c, i) => (
                    <Bar key={c.country} dataKey={c.country} fill={SERIES_COLORS[i % SERIES_COLORS.length]} radius={[6, 6, 0, 0]} animationDuration={700} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="max-h-64 overflow-y-auto scrollbar-thin rounded-xl border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Metric</TableHead>
                    {countries.map((c) => (
                      <TableHead key={c.country} className="text-right">
                        <span className="inline-flex items-center gap-1.5">
                          <img src={c.countryInfo.flag} alt="" className="h-3 w-4 rounded-sm object-cover" loading="lazy" />
                          {c.country}
                        </span>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparisonRows.map((row) => (
                    <TableRow key={row.label}>
                      <TableCell className="text-muted-foreground">{row.label}</TableCell>
                      {countries.map((c) => (
                        <TableCell key={c.country} className="text-right font-medium tabular-nums">{row.values[c.country]}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Select at least two countries to compare.</p>
        )}
      </DialogContent>
    </Dialog>
  )
}
