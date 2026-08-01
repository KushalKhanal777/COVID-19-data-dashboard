import { Prisma, PrismaClient } from '@prisma/client'
import { DEFAULT_PREFERENCES, DuplicateEmailError, type StoredUser, type UserStore } from './types.js'
import type { UserPreferences } from '../types.js'

/**
 * PostgreSQL-backed user store via Prisma. Only instantiated when
 * DATABASE_URL is set (avoids requiring a database in demo mode).
 */
export class PrismaUserStore implements UserStore {
  private prisma: PrismaClient

  constructor() {
    this.prisma = new PrismaClient()
  }

  private map(row: {
    id: string
    email: string
    name: string
    passwordHash: string
    role: string
    prefs: unknown
    createdAt: Date
    favorites: { country: string }[]
    searches: { query: string }[]
  }): StoredUser {
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      passwordHash: row.passwordHash,
      role: row.role,
      preferences: normalizePrefs(row.prefs),
      favorites: row.favorites.map((f) => f.country),
      recentSearches: row.searches.map((s) => s.query),
      createdAt: row.createdAt.toISOString(),
    }
  }

  private base() {
    return {
      favorites: { orderBy: { createdAt: 'desc' as const } },
      searches: { orderBy: { createdAt: 'desc' as const }, take: 10 },
    }
  }

  async ping(): Promise<void> {
    await this.prisma.$queryRaw`SELECT 1`
  }

  async findByEmail(email: string): Promise<StoredUser | null> {
    const row = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: this.base(),
    })
    return row ? this.map(row) : null
  }

  async findById(id: string): Promise<StoredUser | null> {
    const row = await this.prisma.user.findUnique({ where: { id }, include: this.base() })
    return row ? this.map(row) : null
  }

  async create(data: { email: string; name: string; passwordHash: string }): Promise<StoredUser> {
    try {
      const row = await this.prisma.user.create({
        data: {
          email: data.email.trim().toLowerCase(),
          name: data.name.trim(),
          passwordHash: data.passwordHash,
          prefs: DEFAULT_PREFERENCES as object,
        },
        include: this.base(),
      })
      return this.map(row)
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new DuplicateEmailError()
      }
      throw err
    }
  }

  async updateName(id: string, name: string): Promise<StoredUser | null> {
    try {
      const row = await this.prisma.user.update({ where: { id }, data: { name }, include: this.base() })
      return this.map(row)
    } catch {
      return null
    }
  }

  async updatePassword(id: string, passwordHash: string): Promise<StoredUser | null> {
    try {
      const row = await this.prisma.user.update({ where: { id }, data: { passwordHash }, include: this.base() })
      return this.map(row)
    } catch {
      return null
    }
  }

  async updatePreferences(id: string, prefs: Partial<UserPreferences>): Promise<StoredUser | null> {
    const current = await this.findById(id)
    if (!current) return null
    const next = { ...current.preferences, ...prefs }
    const row = await this.prisma.user.update({
      where: { id },
      data: { prefs: next as object },
      include: this.base(),
    })
    return this.map(row)
  }

  async addFavorite(id: string, country: string): Promise<StoredUser | null> {
    try {
      await this.prisma.favorite.create({ data: { userId: id, country } })
    } catch (err) {
      if (!(err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')) {
        throw err
      }
      // duplicate — ignore
    }
    return this.findById(id)
  }

  async removeFavorite(id: string, country: string): Promise<StoredUser | null> {
    await this.prisma.favorite.deleteMany({ where: { userId: id, country } })
    return this.findById(id)
  }

  async addRecentSearch(id: string, query: string): Promise<StoredUser | null> {
    const existing = await this.prisma.recentSearch.findFirst({ where: { userId: id, query } })
    if (existing) {
      await this.prisma.recentSearch.update({ where: { id: existing.id }, data: { createdAt: new Date() } })
    } else {
      await this.prisma.recentSearch.create({ data: { userId: id, query } })
    }
    const all = await this.prisma.recentSearch.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' } })
    for (const stale of all.slice(10)) {
      await this.prisma.recentSearch.delete({ where: { id: stale.id } })
    }
    return this.findById(id)
  }

  async clearSearches(id: string): Promise<StoredUser | null> {
    await this.prisma.recentSearch.deleteMany({ where: { userId: id } })
    return this.findById(id)
  }
}

function normalizePrefs(prefs: unknown): UserPreferences {
  if (!prefs || typeof prefs !== 'object') return { ...DEFAULT_PREFERENCES }
  const p = prefs as Partial<UserPreferences>
  return {
    ...DEFAULT_PREFERENCES,
    ...p,
    notifications: { ...DEFAULT_PREFERENCES.notifications, ...(p.notifications ?? {}) },
  }
}
