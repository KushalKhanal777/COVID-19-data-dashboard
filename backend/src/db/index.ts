import { config } from '../config.js'
import { logger } from '../lib/logger.js'
import type { UserStore } from './types.js'

let storePromise: Promise<UserStore> | null = null

export function getUserStore(): Promise<UserStore> {
  if (!storePromise) {
    storePromise = (async () => {
      if (config.databaseUrl) {
        try {
          const { PrismaUserStore } = await import('./prisma.js')
          const prismaStore = new PrismaUserStore()
          await prismaStore.ping()
          logger.info('User store: PostgreSQL via Prisma')
          return prismaStore
        } catch (err) {
          logger.warn('Failed to connect to PostgreSQL, falling back to in-memory store', (err as Error).message)
        }
      }
      const { MemoryUserStore } = await import('./memory.js')
      const memoryStore = new MemoryUserStore()
      logger.info('User store: in-memory demo mode (set DATABASE_URL to enable PostgreSQL)')
      return memoryStore
    })()
  }
  return storePromise
}
