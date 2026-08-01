import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Sparkline } from '@/components/charts/sparkline'
import { Skeleton } from '@/components/ui/skeleton'
import { useCountUp } from '@/hooks/use-count-up'
import { cn } from '@/lib/utils'

export type MetricTone = 'primary' | 'success' | 'warning' | 'destructive' | 'info' | 'neutral'

interface MetricCardProps {
  label: string
  value: number | null
  format?: (value: number) => string
  icon: LucideIcon
  tone?: MetricTone
  delta?: number | null
  sub?: ReactNode
  spark?: Array<{ value: number }>
  loading?: boolean
  delay?: number
}

const toneClasses: Record<MetricTone, string> = {
  primary: 'from-indigo-500/15 to-violet-500/10 text-primary',
  success: 'from-emerald-500/15 to-teal-500/10 text-success',
  warning: 'from-amber-500/15 to-orange-500/10 text-warning',
  destructive: 'from-rose-500/15 to-red-500/10 text-destructive',
  info: 'from-sky-500/15 to-cyan-500/10 text-info',
  neutral: 'from-slate-500/15 to-slate-500/5 text-muted-foreground',
}

const sparkColors: Record<MetricTone, string> = {
  primary: '#818cf8',
  success: '#34d399',
  warning: '#fbbf24',
  destructive: '#fb7185',
  info: '#38bdf8',
  neutral: '#94a3b8',
}

export function MetricCard({
  label,
  value,
  format,
  icon: Icon,
  tone = 'primary',
  delta,
  sub,
  spark,
  loading,
  delay = 0,
}: MetricCardProps) {
  const display = useCountUp(value ?? 0, 1400)
  const formatted = format ? format(display) : Math.round(display).toLocaleString()

  const deltaTone = delta === null || delta === undefined ? 'neutral' : delta >= 0 ? 'destructive' : 'success'
  const DeltaIcon = delta === null || delta === undefined ? Minus : delta >= 0 ? ArrowUpRight : ArrowDownRight

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    >
      <div className="surface group relative flex h-full flex-col justify-between overflow-hidden p-5 transition-shadow duration-300 hover:shadow-glow">
        <div className="flex items-start justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
          <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br', toneClasses[tone])}>
            <Icon className="h-[18px] w-[18px]" />
          </div>
        </div>

        {loading ? (
          <div className="mt-4 space-y-2">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
        ) : (
          <>
            <div className="mt-4">
              <p className="font-display text-[26px] font-semibold tabular-nums leading-tight tracking-tight">{formatted}</p>
              {delta !== undefined && (
                <div className="mt-1 flex items-center gap-1.5">
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold',
                      deltaTone === 'neutral' && 'text-muted-foreground',
                      deltaTone === 'destructive' && 'bg-destructive/10 text-destructive',
                      deltaTone === 'success' && 'bg-success/10 text-success',
                    )}
                  >
                    <DeltaIcon className="h-3 w-3" />
                    {delta === null || delta === undefined ? '—' : `${Math.abs(delta) >= 1000 ? (Math.abs(delta) / 1000).toFixed(1) + 'K' : Math.round(Math.abs(delta)).toString()} today`}
                  </span>
                  {sub ? <span className="text-[11px] text-muted-foreground">{sub}</span> : null}
                </div>
              )}
            </div>
          </>
        )}

        {spark && spark.length > 0 ? (
          <div className="pointer-events-none mt-3 -mb-1 opacity-80 transition-opacity group-hover:opacity-100">
            <Sparkline data={spark} color={sparkColors[tone]} height={36} />
          </div>
        ) : null}
      </div>
    </motion.div>
  )
}
