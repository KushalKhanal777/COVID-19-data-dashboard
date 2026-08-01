export function severityColor(metric: number, max = 300): string {
  const ratio = Math.min(metric / max, 1)
  if (ratio < 0.1) return '#22c55e'
  if (ratio < 0.25) return '#84cc16'
  if (ratio < 0.5) return '#eab308'
  if (ratio < 0.75) return '#f97316'
  return '#ef4444'
}

export function radiusFor(cases: number, maxCases: number): number {
  if (cases <= 0 || maxCases <= 0) return 3
  return Math.max(3, Math.min(22, 3 + 19 * Math.sqrt(cases / maxCases)))
}

export interface MapLegendItem {
  label: string
  color: string
}

export const SEVERITY_LEGEND: MapLegendItem[] = [
  { label: 'Low', color: '#22c55e' },
  { label: 'Moderate', color: '#84cc16' },
  { label: 'Elevated', color: '#eab308' },
  { label: 'High', color: '#f97316' },
  { label: 'Severe', color: '#ef4444' },
]
