import { useQuery } from '@tanstack/react-query'
import { Bell, BellRing, Newspaper, RefreshCw, TriangleAlert, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { get } from '@/lib/api'
import { formatDateTime } from '@/lib/utils'
import { useOnline } from '@/hooks/use-hooks'
import type { GlobalSummary } from '@/types'

export function NotificationsMenu() {
  const { data: summary } = useQuery({ queryKey: ['summary'], queryFn: () => get<GlobalSummary>('/summary'), staleTime: 10 * 60 * 1000 })
  const online = useOnline()

  const alerts: Array<{ icon: typeof Bell; label: string; detail: string; tone: 'destructive' | 'warning' | 'info' }> = []
  if (summary) {
    if (summary.todayCases > 0) {
      alerts.push({
        icon: TrendingUp,
        label: `${summary.todayCases.toLocaleString()} new cases today`,
        detail: 'Global new case count',
        tone: 'warning',
      })
    }
    if (summary.critical > 0) {
      alerts.push({
        icon: TriangleAlert,
        label: `${summary.critical.toLocaleString()} critical cases`,
        detail: 'Requiring immediate care',
        tone: 'destructive',
      })
    }
    alerts.push({
      icon: RefreshCw,
      label: 'Data updated',
      detail: `Snapshot from ${formatDateTime(summary.updated)}`,
      tone: 'info',
    })
  }
  if (!online) {
    alerts.push({ icon: TriangleAlert, label: 'You are offline', detail: 'Showing cached data', tone: 'destructive' })
  }
  alerts.push({ icon: Newspaper, label: 'Breaking news', detail: 'See the latest headlines', tone: 'info' })

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative text-muted-foreground" aria-label="Notifications">
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(92vw,22rem)] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Notifications</h3>
          </div>
          <Badge variant="outline">{alerts.length} new</Badge>
        </div>
        <div className="max-h-[320px] overflow-y-auto scrollbar-thin py-1">
          {alerts.map((a, i) => {
            const Icon = a.icon
            return (
              <div key={i} className="flex gap-3 px-4 py-3 transition-colors hover:bg-muted/50">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{a.label}</p>
                  <p className="text-xs text-muted-foreground">{a.detail}</p>
                </div>
              </div>
            )
          })}
        </div>
        <Separator />
        <Link to="/news" className="block px-4 py-3 text-center text-xs font-semibold text-primary transition-colors hover:bg-muted/50">
          View news
        </Link>
      </PopoverContent>
    </Popover>
  )
}
