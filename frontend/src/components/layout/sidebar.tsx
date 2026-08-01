import { motion } from 'framer-motion'
import { Activity } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { APP_META, NAV_ITEMS } from './nav'

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const sections = [...new Set(NAV_ITEMS.map((n) => n.section).filter(Boolean))]

  return (
    <div className="flex h-full flex-col gap-2 p-4">
      <NavLink to="/" className="mb-2 flex items-center gap-3 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-glow">
          <Activity className="h-5 w-5 text-white" />
        </div>
        <div className="leading-tight">
          <p className="font-display text-[15px] font-bold tracking-tight">{APP_META.name}</p>
          <p className="text-[11px] text-muted-foreground">{APP_META.tagline}</p>
        </div>
      </NavLink>

      <nav className="flex-1 space-y-4 overflow-y-auto scrollbar-thin" aria-label="Main navigation">
        {sections.map((section) => (
          <div key={section}>
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{section}</p>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((n) => n.section === section).map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200',
                        isActive ? 'text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive ? (
                          <motion.span
                            layoutId="active-nav"
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/15 to-primary/5 ring-1 ring-inset ring-primary/20"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          />
                        ) : null}
                        <Icon className={cn('relative z-10 h-[18px] w-[18px] transition-colors', isActive && 'text-primary')} />
                        <span className="relative z-10">{item.label}</span>
                        {isActive ? <span className="relative z-10 ml-auto h-1.5 w-1.5 rounded-full bg-primary" /> : null}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-3">
        <Separator />
        <div className="rounded-xl border border-border/60 bg-muted/40 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Data source</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">Live figures from disease.sh, refreshed every 10 minutes.</p>
        </div>
        <p className="px-2 text-[11px] text-muted-foreground">v{APP_META.version}</p>
      </div>
    </div>
  )
}
