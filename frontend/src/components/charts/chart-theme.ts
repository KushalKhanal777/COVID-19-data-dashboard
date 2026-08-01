export const SERIES_COLORS = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#0ea5e9', '#ec4899', '#14b8a6', '#a3e635']

export const SEVERITY_SCALE = ['#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444']

interface ChartColors {
  grid: string
  text: string
  tooltipBg: string
  tooltipText: string
}

function readVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  if (!value) return fallback
  const [h, s, l] = value.split(' ').map((part) => Number.parseFloat(part))
  if ([h, s, l].some((n) => Number.isNaN(n))) return fallback
  return `hsl(${h} ${s}% ${l}%)`
}

export function getChartColors(): ChartColors {
  return {
    grid: readVar('--border', '#e5e7eb'),
    text: readVar('--muted-foreground', '#6b7280'),
    tooltipBg: readVar('--popover', '#ffffff'),
    tooltipText: readVar('--popover-foreground', '#18181b'),
  }
}

export function getAxisStyle() {
  return { fontSize: 11, fill: getChartColors().text }
}

export function customTooltipStyle(colors: ChartColors) {
  return {
    borderRadius: 12,
    border: '1px solid var(--border)',
    background: colors.tooltipBg,
    color: colors.tooltipText,
    boxShadow: '0 20px 50px -20px rgb(0 0 0 / 0.4)',
    fontSize: 12,
    padding: '10px 14px',
  }
}

export function formatAxisDate(value: string | number | Date): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
