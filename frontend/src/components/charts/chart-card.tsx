import { motion } from 'framer-motion'
import { Download, Maximize2, MinusCircle } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { exportHtmlElementAsPng } from '@/lib/export'
import { cn } from '@/lib/utils'
import { toast } from '@/store/toast'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface ChartCardProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
  actions?: ReactNode
  exportName?: string
  delay?: number
}

export function ChartCard({ title, description, children, className, actions, exportName, delay = 0 }: ChartCardProps) {
  const exportRef = useRef<HTMLDivElement>(null)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: 'easeOut' }}
    >
      <Card className={cn('group h-full overflow-hidden', className)}>
        <div className="flex items-start justify-between gap-3 p-5 pb-2">
          <div>
            <h3 className="font-display text-sm font-semibold">{title}</h3>
            {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
          </div>
          <div className="flex items-center gap-1">
            {actions}
            {exportName ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground"
                    onClick={() => {
                      if (exportRef.current) {
                        void exportHtmlElementAsPng(exportRef.current, `${exportName}.png`).then(() =>
                          toast('Chart exported', { description: `${exportName}.png saved`, variant: 'success' }),
                        )
                      }
                    }}
                    aria-label={`Export ${title} as PNG`}
                  >
                    <Download />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Export PNG</TooltipContent>
              </Tooltip>
            ) : null}
          </div>
        </div>
        <div ref={exportRef} className="px-2 pb-3">
          {children}
        </div>
      </Card>
    </motion.div>
  )
}

export function chartIconPlaceholder() {
  return (
    <span className="flex items-center gap-1 text-muted-foreground opacity-40">
      <Maximize2 className="h-3 w-3" />
      <MinusCircle className="h-3 w-3" />
    </span>
  )
}
