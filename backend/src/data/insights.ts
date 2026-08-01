import type { CountryStats, GlobalSummary, HistoricalSeries, Insight } from '../types.js'

function round(value: number, digits = 1): number {
  const f = Math.pow(10, digits)
  return Math.round(value * f) / f
}

function lastN(series: HistoricalSeries[], n: number) {
  const timeline = series[0]?.timeline ?? []
  return timeline.slice(-Math.min(n, timeline.length))
}

/**
 * Rule-based insight engine that turns raw figures into human readable,
 * "AI-style" observations. Values are computed live from fresh data.
 */
export function computeInsights(
  summary: GlobalSummary,
  globalHistory: HistoricalSeries,
  countries: CountryStats[],
): Insight[] {
  const insights: Insight[] = []

  const recent = lastN([globalHistory], 15)
  if (recent.length >= 8) {
    const daily = recent.map((p, i) => (i === 0 ? 0 : Math.max(0, p.cases - (recent[i - 1]?.cases ?? 0))))
    const weekly = daily.slice(-7).reduce((a, b) => a + b, 0)
    const previous = daily.slice(-14, -7).reduce((a, b) => a + b, 0)
    if (previous > 0) {
      const change = ((weekly - previous) / previous) * 100
      if (change > 5) {
        insights.push({
          id: 'cases-up',
          kind: 'negative',
          title: 'Cases are trending up',
          detail: `New cases increased by ${round(Math.abs(change))}% compared to the previous 7-day window.`,
          value: round(change),
        })
      } else if (change < -5) {
        insights.push({
          id: 'cases-down',
          kind: 'positive',
          title: 'Cases are declining',
          detail: `New cases decreased by ${round(Math.abs(change))}% compared to the previous 7-day window.`,
          value: round(change),
        })
      } else {
        insights.push({
          id: 'cases-stable',
          kind: 'neutral',
          title: 'Cases are stable',
          detail: `New cases changed by ${round(Math.abs(change))}% over the last week — a stable trend.`,
          value: round(change),
        })
      }
    }
  }

  const mortality = summary.cases > 0 ? (summary.deaths / summary.cases) * 100 : 0
  insights.push({
    id: 'mortality',
    kind: mortality > 2 ? 'negative' : mortality > 1 ? 'neutral' : 'positive',
    title: 'Global mortality rate',
    detail: `${round(mortality, 2)}% of reported cases have been fatal.`,
    value: mortality,
  })

  const recoveryRate = summary.cases > 0 ? (summary.recovered / summary.cases) * 100 : 0
  insights.push({
    id: 'recovery',
    kind: 'positive',
    title: 'Recovery rate',
    detail: `${round(recoveryRate)}% of reported cases have recovered.`,
    value: recoveryRate,
  })

  const activeRatio = summary.cases > 0 ? (summary.active / summary.cases) * 100 : 0
  insights.push({
    id: 'active',
    kind: activeRatio > 20 ? 'negative' : 'neutral',
    title: 'Active burden',
    detail: `${round(activeRatio)}% of all reported cases are currently active.`,
    value: activeRatio,
  })

  if (summary.vaccinations && summary.population > 0) {
    const coverage = (summary.vaccinations / summary.population) * 100
    insights.push({
      id: 'vaccine',
      kind: coverage >= 100 ? 'positive' : 'info',
      title: 'Vaccination coverage',
      detail: `Around ${round(coverage)}% of the population has received at least one dose-equivalent of a COVID-19 vaccine.`,
      value: coverage,
    })
  }

  const testing = summary.testsPerCase ?? 0
  if (testing > 0) {
    insights.push({
      id: 'testing',
      kind: testing >= 10 ? 'positive' : 'neutral',
      title: 'Testing intensity',
      detail: `Roughly ${round(testing)} tests are performed for every confirmed case.`,
      value: testing,
    })
  }

  const sorted = [...countries].sort((a, b) => b.cases - a.cases)
  const top = sorted[0]
  if (top) {
    insights.push({
      id: 'top-country',
      kind: 'info',
      title: 'Most affected country',
      detail: `${top.country} leads with ${top.cases.toLocaleString()} total cases (${round(top.casesPerHundredThousand)} per 100k people).`,
      value: top.cases,
    })
  }

  const fastest = [...countries]
    .filter((c) => c.population > 1_000_000 && c.todayCases > 0)
    .sort((a, b) => b.casesPerHundredThousand - a.casesPerHundredThousand)[0]
  if (fastest) {
    insights.push({
      id: 'hotspot',
      kind: 'negative',
      title: 'Active hotspot',
      detail: `${fastest.country} has the highest case density at ${round(fastest.casesPerHundredThousand)} cases per 100k people.`,
      value: fastest.casesPerHundredThousand,
    })
  }

  return insights
}
