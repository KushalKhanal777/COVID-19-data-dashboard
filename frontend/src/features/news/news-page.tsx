import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowUpRight, Newspaper, Search, Shuffle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState, ErrorState } from '@/components/shared/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { get } from '@/lib/api'
import { relativeTime } from '@/lib/utils'
import { useDebounce } from '@/hooks/use-hooks'
import { useDocumentTitle } from '@/hooks/use-hooks'
import type { NewsArticle } from '@/types'

const CATEGORIES = ['All', 'Vaccine', 'Cases', 'Research', 'Policy', 'Variants']

export function NewsPage() {
  useDocumentTitle('News')
  const [query, setQuery] = useState('')
  const debounced = useDebounce(query, 350)
  const [category, setCategory] = useState('All')

  const newsQuery = useQuery({
    queryKey: ['news', 36, debounced || undefined],
    queryFn: () => get<NewsArticle[]>(`/news?max=36${debounced ? `&query=${encodeURIComponent(debounced)}` : ''}`),
    staleTime: 10 * 60 * 1000,
  })

  const articles = useMemo(() => newsQuery.data ?? [], [newsQuery.data])

  const filtered = useMemo(() => {
    if (category === 'All') return articles
    return articles.filter((a) => {
      const text = `${a.title} ${a.description}`.toLowerCase()
      const map: Record<string, string[]> = {
        Vaccine: ['vaccine', 'vaccinat', 'dose', 'booster'],
        Cases: ['case', 'infection', 'outbreak', 'surge'],
        Research: ['research', 'study', 'trial', 'science'],
        Policy: ['policy', 'government', 'restriction', 'lockdown', 'travel'],
        Variants: ['variant', 'strain', 'omicron', 'delta', 'mutation'],
      }
      return (map[category] ?? []).some((k) => text.includes(k))
    })
  }, [articles, category])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Stay informed"
        title="COVID-19 news"
        description="Latest headlines from trusted sources around the world."
        actions={
          <Button variant="outline" onClick={() => void newsQuery.refetch()}>
            <Shuffle /> Refresh
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search headlines…" className="pl-9" aria-label="Search news" />
        </div>
        <Tabs value={category} onValueChange={setCategory}>
          <TabsList className="h-10 w-full justify-start overflow-x-auto sm:w-auto">
            {CATEGORIES.map((c) => (
              <TabsTrigger key={c} value={c} className="px-3 text-xs">{c}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {newsQuery.isError ? (
        <ErrorState onRetry={() => void newsQuery.refetch()} />
      ) : newsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 w-full rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No articles found" description="Try a different keyword or category." />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((a, i) => (
            <motion.a
              key={a.url}
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 6) * 0.05 }}
              className="group surface flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="relative h-40 w-full overflow-hidden bg-muted">
                {a.image ? (
                  <img src={a.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-cyan-500/10">
                    <Newspaper className="h-10 w-10 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-background/85 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  {a.source}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-snug">{a.title}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground">{a.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <Badge variant="outline">{category === 'All' ? 'News' : category}</Badge>
                  <span className="flex items-center gap-3 text-xs text-muted-foreground">
                    {a.publishedAt ? <span>{relativeTime(a.publishedAt)}</span> : null}
                    <span className="inline-flex items-center gap-1 font-semibold text-primary transition-transform group-hover:translate-x-0.5">
                      Read more <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </span>
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      )}
    </div>
  )
}
