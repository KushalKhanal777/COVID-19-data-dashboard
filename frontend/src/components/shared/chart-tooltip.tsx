import { formatFullNumber, formatDate } from '@/lib/utils'
import { getChartColors } from '@/components/charts/chart-theme'

interface TooltipEntry {
  name?: string
  value?: number | string
  color?: string
  dataKey?: string | number
  stroke?: string
  fill?: string
  payload?: Record<string, unknown>
}

export function ChartTooltip({
  active,
  payload,
  label,
  valueFormat = (v: number) => formatFullNumber(v),
}: {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string | number
  valueFormat?: (value: number) => string
}) {
  if (!active || !payload || payload.length === 0) return null
  const colors = getChartColors()
  return (
    <div
      className="rounded-xl border border-border px-3 py-2 text-xs shadow-soft"
      style={{ background: colors.tooltipBg, color: colors.tooltipText }}
    >
      <p className="mb-1.5 font-semibold">{label ? formatDate(String(label)) : ''}</p>
      <div className="space-y-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-full" style={{ background: entry.color ?? entry.stroke ?? entry.fill ?? '#6366f1' }} />
              {entry.name ?? String(entry.dataKey ?? '')}
            </span>
            <span className="font-semibold tabular-nums">
              {typeof entry.value === 'number' ? valueFormat(entry.value) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
