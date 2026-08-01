import { Router, type Request, type Response } from 'express'
import { getCountries, getCountryDetail, getForecast, getGlobalHistorical, getGlobalSummary, getHistorical, getNews, getVaccineCountries, getVaccineTimeline } from '../data/covid.js'
import { computeInsights } from '../data/insights.js'
import type { NewsQuery } from '../data/covid.js'
import { logger } from '../lib/logger.js'

export const publicRouter = Router()

function wrap(handler: (req: Request, res: Response) => Promise<unknown>) {
  return async (req: Request, res: Response) => {
    try {
      const data = await handler(req, res)
      if (!res.headersSent) res.json(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      const status = (err as Error & { status?: number }).status ?? 502
      if (status >= 500) logger.error('api error', message)
      res.status(status).json({
        error: status >= 500
          ? 'Upstream data service is temporarily unavailable. Please try again in a moment.'
          : message,
      })
    }
  }
}

publicRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() })
})

publicRouter.get(
  '/summary',
  wrap(async () => getGlobalSummary()),
)

publicRouter.get(
  '/countries',
  wrap(async () => getCountries()),
)

publicRouter.get(
  '/countries/:id',
  wrap(async (req) => {
    const detail = await getCountryDetail(req.params.id)
    if (!detail) {
      const err = new Error('Country not found')
      ;(err as Error & { status?: number }).status = 404
      throw err
    }
    return detail
  }),
)

publicRouter.get(
  '/historical',
  wrap(async (req) => {
    const scope = typeof req.query.scope === 'string' ? req.query.scope : 'global'
    const lastdays = Number(req.query.lastdays ?? 90)
    return getHistorical(scope, lastdays)
  }),
)

publicRouter.get(
  '/vaccines/timeline',
  wrap(async (req) => {
    const lastdays = Number(req.query.lastdays ?? 90)
    return getVaccineTimeline(lastdays)
  }),
)

publicRouter.get(
  '/vaccines',
  wrap(async () => getVaccineCountries()),
)

publicRouter.get(
  '/news',
  wrap(async (req) => {
    const query: NewsQuery = {}
    if (req.query.max) query.max = Number(req.query.max)
    if (typeof req.query.query === 'string') query.query = req.query.query
    return getNews(query)
  }),
)

publicRouter.get(
  '/insights',
  wrap(async () => {
    const [summary, history, countries] = await Promise.all([
      getGlobalSummary(),
      getGlobalHistorical(30),
      getCountries(),
    ])
    return computeInsights(summary, history[0], countries)
  }),
)

publicRouter.get(
  '/forecast',
  wrap(async (req) => {
    const scope = typeof req.query.scope === 'string' ? req.query.scope : 'global'
    const lastdays = Number(req.query.lastdays ?? 90)
    return getForecast(scope, lastdays)
  }),
)
