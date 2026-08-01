import { randomUUID } from 'node:crypto'
import { DEFAULT_PREFERENCES, DuplicateEmailError, type StoredUser, type UserStore } from './types.js'

/**
 * In-memory user store used when PostgreSQL is not configured.
 * Data is lost on restart — ideal for quick local development.
 */
export class MemoryUserStore implements UserStore {
  private users = new Map<string, StoredUser>()

  private persist(user: StoredUser): StoredUser {
    this.users.set(user.id, user)
    return user
  }

  private capSearch(user: StoredUser): void {
    if (user.recentSearches.length > 10) {
      user.recentSearches = user.recentSearches.slice(0, 10)
    }
  }

  async findByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.trim().toLowerCase()
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === normalized) return user
    }
    return null
  }

  async ping(): Promise<void> {
    return undefined
  }

  async findById(id: string): Promise<StoredUser | null> {
    return this.users.get(id) ?? null
  }

  async create(data: { email: string; name: string; passwordHash: string }): Promise<StoredUser> {
    const email = data.email.trim().toLowerCase()
    for (const user of this.users.values()) {
      if (user.email === email) throw new DuplicateEmailError()
    }
    const user: StoredUser = {
      id: randomUUID(),
      email,
      name: data.name.trim(),
      passwordHash: data.passwordHash,
      role: 'user',
      preferences: { ...DEFAULT_PREFERENCES },
      favorites: [],
      recentSearches: [],
      createdAt: new Date().toISOString(),
    }
    return this.persist(user)
  }

  async updateName(id: string, name: string): Promise<StoredUser | null> {
    const user = this.users.get(id)
    if (!user) return null
    user.name = name
    return this.persist(user)
  }

  async updatePassword(id: string, passwordHash: string): Promise<StoredUser | null> {
    const user = this.users.get(id)
    if (!user) return null
    user.passwordHash = passwordHash
    return this.persist(user)
  }

  async updatePreferences(id: string, prefs: Partial<StoredUser['preferences']>): Promise<StoredUser | null> {
    const user = this.users.get(id)
    if (!user) return null
    user.preferences = {
      ...user.preferences,
      ...prefs,
      notifications: { ...user.preferences.notifications, ...(prefs.notifications ?? {}) },
    }
    return this.persist(user)
  }

  async addFavorite(id: string, country: string): Promise<StoredUser | null> {
    const user = this.users.get(id)
    if (!user) return null
    if (!user.favorites.includes(country)) user.favorites = [country, ...user.favorites]
    return this.persist(user)
  }

  async removeFavorite(id: string, country: string): Promise<StoredUser | null> {
    const user = this.users.get(id)
    if (!user) return null
    user.favorites = user.favorites.filter((c) => c !== country)
    return this.persist(user)
  }

  async addRecentSearch(id: string, query: string): Promise<StoredUser | null> {
    const user = this.users.get(id)
    if (!user) return null
    user.recentSearches = [query, ...user.recentSearches.filter((q) => q !== query)]
    this.capSearch(user)
    return this.persist(user)
  }

  async clearSearches(id: string): Promise<StoredUser | null> {
    const user = this.users.get(id)
    if (!user) return null
    user.recentSearches = []
    return this.persist(user)
  }
}
