import { motion } from 'framer-motion'
import { CloudOff, RefreshCcw, SearchX, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

interface StateProps {
  title?: string
  description?: string
  icon?: LucideIcon
  action?: ReactNode
  className?: string
}

function StateShell({ title, description, icon: Icon, action, className = '' }: StateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center ${className}`}
    >
      {Icon ? (
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-6 w-6" />
        </div>
      ) : null}
      <div>
        <h3 className="font-display text-base font-semibold">{title}</h3>
        {description ? <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </motion.div>
  )
}

export function ErrorState({ title = 'Something went wrong', description, onRetry, className }: StateProps & { onRetry?: () => void }) {
  return (
    <StateShell
      icon={CloudOff}
      title={title}
      description={description ?? 'We couldn’t load the data. This usually happens when the upstream service is slow.'}
      className={className}
      action={
        onRetry ? (
          <Button variant="outline" onClick={onRetry}>
            <RefreshCcw />
            Try again
          </Button>
        ) : undefined
      }
    />
  )
}

export function EmptyState({ title = 'No results', description, className }: StateProps) {
  return <StateShell icon={SearchX} title={title} description={description} className={className} />
}

export function OfflineState({ onRetry }: { onRetry?: () => void }) {
  return (
    <StateShell
      icon={CloudOff}
      title="You're offline"
      description="Connect to the internet to see live data. Your browser will retry automatically when you're back."
      action={onRetry ? <Button onClick={onRetry}><RefreshCcw /> Retry</Button> : undefined}
    />
  )
}
