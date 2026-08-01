import type { CountryStats, HistoricalSeries } from '@/types'

/** Download an array of objects as a CSV file. */
export function exportCsv(filename: string, rows: Record<string, string | number | null | undefined>[]): void {
  if (rows.length === 0) return
  const headers = Object.keys(rows[0] ?? {})
  const escape = (value: string | number | null | undefined) => {
    const s = value === null || value === undefined ? '' : String(value)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const csv = [headers.join(','), ...rows.map((row) => headers.map((h) => escape(row[h])).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, filename)
}

export function countriesToCsv(countries: CountryStats[]): void {
  exportCsv(
    `covid-countries-${new Date().toISOString().slice(0, 10)}.csv`,
    countries.map((c) => ({
      Country: c.country,
      Continent: c.continent,
      'Total Cases': c.cases,
      'New Cases': c.todayCases,
      'Total Deaths': c.deaths,
      'New Deaths': c.todayDeaths,
      Recovered: c.recovered,
      Active: c.active,
      Critical: c.critical,
      'Cases / 1M': Math.round(c.casesPerOneMillion),
      'Deaths / 1M': Math.round(c.deathsPerOneMillion),
      Tests: c.tests,
      Population: c.population,
      'Vaccination %': c.vaccinationRate === null ? '' : c.vaccinationRate.toFixed(2),
    })),
  )
}

export function historicalToCsv(series: HistoricalSeries[]): void {
  const rows = series.flatMap((s) =>
    s.timeline.map((p) => ({
      Country: s.country,
      Date: p.date,
      'Total Cases': p.cases,
      'Total Deaths': p.deaths,
      Recovered: p.recovered,
    })),
  )
  exportCsv(`covid-trends-${new Date().toISOString().slice(0, 10)}.csv`, rows)
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function exportHtmlElementAsPng(element: HTMLElement, filename: string): Promise<void> {
  const isDark = document.documentElement.classList.contains('dark')
  return import('html2canvas').then(({ default: html2canvas }) =>
    html2canvas(element, {
      backgroundColor: isDark ? '#0b1021' : '#ffffff',
      scale: 2,
      useCORS: true,
    }).then((canvas) => {
      canvas.toBlob((blob) => {
        if (blob) downloadBlob(blob, filename)
      }, 'image/png')
    }),
  )
}

export function printPage(): void {
  window.print()
}
