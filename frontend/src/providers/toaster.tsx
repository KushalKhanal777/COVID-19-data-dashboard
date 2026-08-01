import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, TriangleAlert, XCircle } from 'lucide-react'
import { useToastStore } from '@/store/toast'

const iconMap = {
  default: Info,
  success: CheckCircle2,
  error: XCircle,
  warning: TriangleAlert,
  info: Info,
}

const accentMap = {
  default: 'border-border bg-card text-foreground',
  success: 'border-success/40 bg-card text-foreground',
  error: 'border-destructive/40 bg-card text-foreground',
  warning: 'border-warning/40 bg-card text-foreground',
  info: 'border-info/40 bg-card text-foreground',
}

export function Toaster() {
  const { toasts, dismiss } = useToastStore()

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,24rem)] flex-col gap-2"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = iconMap[t.variant] ?? iconMap.default
          return (
            <motion.button
              key={t.id}
              type="button"
              onClick={() => dismiss(t.id)}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              aria-label={`Dismiss notification: ${t.title}`}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 text-left shadow-soft backdrop-blur-xl ${accentMap[t.variant] ?? accentMap.default}`}
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">{t.title}</p>
                {t.description ? <p className="mt-0.5 text-sm text-muted-foreground">{t.description}</p> : null}
              </div>
            </motion.button>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
