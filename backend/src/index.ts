import 'dotenv/config'
import { createApp } from './app.js'
import { config } from './config.js'
import { logger } from './lib/logger.js'

const app = createApp()

const server = app.listen(config.port, () => {
  logger.info(`API listening on http://localhost:${config.port}`, {
    env: config.nodeEnv,
    demoMode: !config.databaseUrl,
  })
})

function shutdown(signal: string) {
  logger.info(`received ${signal}, shutting down gracefully`)
  server.close(() => {
    logger.info('server closed')
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
