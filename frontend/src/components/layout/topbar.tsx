import { useQuery } from '@tanstack/react-query'
import { Maximize, Menu, Minimize, Search, WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Kbd, ShortcutHint } from '@/components/ui/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { get } from '@/lib/api'
import { relativeTime } from '@/lib/utils'
import { useOnline } from '@/hooks/use-hooks'
import { useUiStore } from '@/store/ui'
import type { GlobalSummary } from '@/types'
import { NotificationsMenu } from './notifications-menu'
import { ThemeToggle } from './theme-toggle'
import { UserMenu } from './user-menu'

export function TopBar() {
  const setPaletteOpen = useUiStore((s) => s.setPaletteOpen)
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen)
  const online = useOnline()
  const [fullscreen, setFullscreen] = useState(false)

  const { data: summary } = useQuery({
    queryKey: ['summary'],
    queryFn: () => get<GlobalSummary>('/summary'),
    staleTime: 10 * 60 * 1000,
  })

  useEffect(() => {
    const onFsChange = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined)
    } else {
      void document.documentElement.requestFullscreen().catch(() => undefined)
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl sm:px-6">
      <Button variant="ghost" size="icon" className="text-muted-foreground lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation">
        <Menu />
      </Button>

      <button
        onClick={() => setPaletteOpen(true)}
        className="group flex h-10 w-full max-w-md items-center gap-2.5 rounded-xl border border-input bg-muted/40 px-3 text-sm text-muted-foreground transition-all hover:border-primary/40 hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Search"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search countries…</span>
        <ShortcutHint>
          <Kbd>⌘</Kbd> <Kbd>K</Kbd>
        </ShortcutHint>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        {!online ? (
          <span className="mr-1 inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-2.5 py-1 text-[11px] font-semibold text-destructive">
            <WifiOff className="h-3 w-3" /> Offline
          </span>
        ) : summary ? (
          <span className="mr-1 hidden items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success md:inline-flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
            </span>
            Updated {relativeTime(summary.updated)}
          </span>
        ) : null}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="hidden text-muted-foreground sm:inline-flex" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {fullscreen ? <Minimize className="h-[18px] w-[18px]" /> : <Maximize className="h-[18px] w-[18px]" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{fullscreen ? 'Exit fullscreen' : 'Fullscreen'}</TooltipContent>
        </Tooltip>

        <NotificationsMenu />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}

