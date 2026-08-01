import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import { config } from './config.js'
import { logger } from './lib/logger.js'
import { publicRouter } from './routes/public.js'
import { userRouter } from './routes/user.js'

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)
  app.use(helmet({ contentSecurityPolicy: false }))
  app.use(
    cors({
      origin: config.corsOrigin.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '256kb' }))

  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: config.isProduction ? 300 : 2000,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Too many requests, please slow down.' },
    }),
  )

  app.use(
    '/api/auth/login',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 20,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Too many login attempts, please try again later.' },
    }),
  )

  app.use('/api', publicRouter)
  app.use('/api', userRouter)

  app.get('/', (_req, res) => {
    res.json({ name: 'COVID-19 Analytics API', health: '/api/health', version: '1.0.0' })
  })

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' })
  })

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    const meta = err as Error & { status?: number; type?: string }
    let status = meta.status ?? 500
    if (meta.type === 'entity.parse.failed') status = 400
    if (meta.type === 'entity.too.large') status = 413
    if (status >= 500) logger.error('unhandled error', err.message)
    res.status(status).json({
      error: status >= 500 ? 'Internal server error' : err.message || 'Bad request',
    })
  })

  return app
}
