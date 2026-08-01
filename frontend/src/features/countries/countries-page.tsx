import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, GitCompareArrows, Heart, Search, Star } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState, ErrorState } from '@/components/shared/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Skeleton } from '@/components/ui/skeleton'
import { CompareDialog } from '@/features/countries/compare-dialog'
import { get } from '@/lib/api'
import { CONTINENTS, filterCountries, SORT_OPTIONS, sortCountries, type SortKey } from '@/lib/countries'
import { countriesToCsv } from '@/lib/export'
import { formatFullNumber, formatPercent } from '@/lib/utils'
import { useDebounce } from '@/hooks/use-hooks'
import { useFavorites } from '@/hooks/use-favorites'
import { useDocumentTitle } from '@/hooks/use-hooks'
import { useFavoritesStore } from '@/store/favorites'
import { toast } from '@/store/toast'
import { cn } from '@/lib/utils'
import type { CountryStats } from '@/types'

const PAGE_SIZE = 25

export function CountriesPage() {
  useDocumentTitle('Countries')
  const { data: countries = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['countries'],
    queryFn: () => get<CountryStats[]>('/countries'),
    staleTime: 10 * 60 * 1000,
  })

  const [search, setSearch] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const debouncedSearch = useDebounce(search, 250)
  const [continent, setContinent] = useState('All')
  const [population, setPopulation] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('cases')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [compareOpen, setCompareOpen] = useState(false)
  const [selected, setSelected] = useState<CountryStats[]>([])
  const searchRef = useRef<HTMLInputElement>(null)

  const { toggleFavorite, has } = useFavorites()
  const favoriteList = useFavoritesStore((s) => s.favorites)

  const filtered = useMemo(() => {
    const range: Record<string, { minPopulation: number; maxPopulation: number }> = {
      all: { minPopulation: 0, maxPopulation: 2_000_000_000 },
      lt1m: { minPopulation: 0, maxPopulation: 1_000_000 },
      b1m10m: { minPopulation: 1_000_000, maxPopulation: 10_000_000 },
      b10m100m: { minPopulation: 10_000_000, maxPopulation: 100_000_000 },
      gt100m: { minPopulation: 100_000_000, maxPopulation: 2_000_000_000 },
    }
    const list = filterCountries(countries, {
      search: debouncedSearch,
      continent,
      ...range[population],
    })
    return favoritesOnly ? list.filter((c) => favoriteList.includes(c.country)) : list
  }, [countries, debouncedSearch, continent, population, favoritesOnly, favoriteList])

  const sorted = useMemo(() => sortCountries(filtered, sortKey, sortDir === 'asc'), [filtered, sortKey, sortDir])

  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const safePage = Math.min(page, pages)
  const rows = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const suggestions = useMemo(() => {
    if (!search.trim()) return []
    return countries.filter((c) => c.country.toLowerCase().includes(search.toLowerCase())).slice(0, 6)
  }, [countries, search])

  const totalCases = filtered.reduce((a, c) => a + c.cases, 0)
  const totalDeaths = filtered.reduce((a, c) => a + c.deaths, 0)

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const toggleCompare = (c: CountryStats) => {
    setSelected((prev) => {
      const exists = prev.some((p) => p.country === c.country)
      const next = exists ? prev.filter((p) => p.country !== c.country) : [...prev, c]
      return next.slice(0, 4)
    })
  }

  const headerCell = (key: SortKey, label: string, className?: string) => (
    <TableHead className={cn('cursor-pointer select-none hover:text-foreground', className)} onClick={() => toggleSort(key)}>
      <span className="inline-flex items-center gap-1">
        {label}
        {sortKey === key ? sortDir === 'asc' ? <ArrowUp className="h-3 w-3 text-primary" /> : <ArrowDown className="h-3 w-3 text-primary" /> : null}
      </span>
    </TableHead>
  )

  if (isError && !isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Countries" description="Search, filter and compare every country's COVID-19 statistics." />
        <ErrorState onRetry={() => void refetch()} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Explore"
        title="Countries"
        description="Search, filter and compare COVID-19 statistics for every country."
        actions={
          <>
            <Button variant="outline" onClick={() => { if (isLoading || sorted.length === 0) { toast('Nothing to export', { description: 'Wait for data to load or adjust your filters.', variant: 'info' }); return } countriesToCsv(sorted); toast('Exported', { description: `${sorted.length} countries exported to CSV`, variant: 'success' }) }}>
              <Download /> CSV
            </Button>
            <Button variant="outline" onClick={() => setCompareOpen(true)} disabled={selected.length < 2}>
              <GitCompareArrows /> Compare ({selected.length})
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input ref={searchRef} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); setShowSuggestions(true) }} onFocus={() => setShowSuggestions(true)} onBlur={() => setTimeout(() => setShowSuggestions(false), 150)} placeholder="Search by country name or ISO code…" className="pl-9" aria-label="Search countries" />
          {showSuggestions && suggestions.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-border bg-popover shadow-soft">
              {suggestions.map((c) => (
                <button key={c.country} className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-accent" onMouseDown={() => { setSearch(c.country); setPage(1); setShowSuggestions(false) }}>
                  <img src={c.countryInfo.flag} alt="" className="h-3.5 w-5 rounded-sm object-cover" loading="lazy" />
                  <span className="flex-1">{c.country}</span>
                  <span className="text-xs tabular-nums text-muted-foreground">{formatFullNumber(c.cases)}</span>
                </button>
              ))}
            </motion.div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={continent} onValueChange={(v) => { setContinent(v); setPage(1) }}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Continent" />
            </SelectTrigger>
            <SelectContent>
              {CONTINENTS.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={population} onValueChange={(v) => { setPopulation(v); setPage(1) }}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Population" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All populations</SelectItem>
              <SelectItem value="lt1m">Under 1M</SelectItem>
              <SelectItem value="b1m10m">1M – 10M</SelectItem>
              <SelectItem value="b10m100m">10M – 100M</SelectItem>
              <SelectItem value="gt100m">Over 100M</SelectItem>
            </SelectContent>
          </Select>

          <Select value={String(sortKey)} onValueChange={(v) => setSortKey(v as SortKey)}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant={favoritesOnly ? 'default' : 'outline'} size="icon" onClick={() => { setFavoritesOnly((f) => !f); setPage(1) }} aria-label="Favorites only" className={cn(favoritesOnly && 'text-primary-foreground')}>
            <Star className={cn(favoritesOnly && 'fill-current')} />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span><strong className="text-foreground">{formatFullNumber(filtered.length)}</strong> countries</span>
        <span><strong className="text-foreground">{formatFullNumber(totalCases)}</strong> total cases</span>
        <span><strong className="text-foreground">{formatFullNumber(totalDeaths)}</strong> deaths</span>
        {debouncedSearch ? <Button variant="link" size="sm" className="h-6 px-1" onClick={() => setSearch('')}>Clear search</Button> : null}
      </div>

      <div className="surface overflow-hidden">
        {isLoading ? (
          <div className="space-y-1 p-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState title="No countries match" description="Try adjusting your search or filters." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-10" aria-label="Favorite" />
                {headerCell('country', 'Country')}
                {headerCell('cases', 'Cases', 'text-right')}
                {headerCell('todayCases', 'New', 'text-right')}
                {headerCell('deaths', 'Deaths', 'text-right')}
                {headerCell('recovered', 'Recovered', 'text-right hidden xl:table-cell')}
                {headerCell('active', 'Active', 'text-right hidden lg:table-cell')}
                {headerCell('casesPerOneMillion', 'Per 1M', 'text-right hidden 2xl:table-cell')}
                {headerCell('vaccinationRate', 'Vaccinated', 'text-right hidden md:table-cell')}
                {headerCell('population', 'Population', 'text-right hidden sm:table-cell')}
                <TableHead className="w-10" aria-label="Compare" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => {
                const isFav = has(c.country)
                const isSelected = selected.some((p) => p.country === c.country)
                return (
                  <TableRow key={c.country} className="group">
                    <TableCell>
                      <button onClick={() => toggleFavorite(c.country)} aria-label={`${isFav ? 'Remove' : 'Add'} ${c.country} to favorites`} className={cn('transition-colors hover:text-primary', isFav ? 'text-amber-500' : 'text-muted-foreground')}>
                        <Heart className={cn('h-4 w-4', isFav && 'fill-current')} />
                      </button>
                    </TableCell>
                    <TableCell>
                      <Link to={`/countries/${c.countryInfo.iso3 ?? c.country}`} className="flex items-center gap-3">
                        <img src={c.countryInfo.flag} alt={`${c.country} flag`} className="h-4 w-6 rounded-sm object-cover shadow-sm" loading="lazy" />
                        <span className="font-medium">{c.country}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{formatFullNumber(c.cases)}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{formatFullNumber(c.todayCases)}</TableCell>
                    <TableCell className="text-right tabular-nums text-destructive">{formatFullNumber(c.deaths)}</TableCell>
                    <TableCell className="text-right tabular-nums text-success hidden xl:table-cell">{formatFullNumber(c.recovered)}</TableCell>
                    <TableCell className="text-right tabular-nums text-warning hidden lg:table-cell">{formatFullNumber(c.active)}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground hidden 2xl:table-cell">{formatFullNumber(c.casesPerOneMillion)}</TableCell>
                    <TableCell className="text-right hidden md:table-cell">
                      {c.vaccinationRate === null ? <span className="text-muted-foreground">—</span> : (
                        <Badge variant={c.vaccinationRate > 60 ? 'success' : c.vaccinationRate > 30 ? 'info' : 'warning'}>{formatPercent(c.vaccinationRate)}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground hidden sm:table-cell">{formatFullNumber(c.population)}</TableCell>
                    <TableCell>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button onClick={() => toggleCompare(c)} aria-label={`Toggle ${c.country} in comparison`} className={cn('transition-colors hover:text-primary', isSelected ? 'text-primary' : 'text-muted-foreground')}>
                            <GitCompareArrows className="h-4 w-4" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>{isSelected ? 'Remove from comparison' : 'Add to comparison'}</TooltipContent>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}

        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <p className="text-xs text-muted-foreground">
            Showing <strong>{rows.length}</strong> of <strong>{sorted.length}</strong>
          </p>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
              <ChevronLeft />
            </Button>
            <span className="min-w-10 text-center text-xs text-muted-foreground">{safePage} / {pages}</span>
            <Button variant="ghost" size="icon-sm" disabled={safePage >= pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
              <ChevronRight />
            </Button>
          </div>
        </div>
      </div>

      <CompareDialog open={compareOpen} onOpenChange={setCompareOpen} countries={selected} />
    </div>
  )
}
