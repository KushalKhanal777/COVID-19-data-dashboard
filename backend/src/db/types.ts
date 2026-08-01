import type { PublicUser, UserPreferences } from '../types.js'

export interface StoredUser {
  id: string
  email: string
  name: string
  passwordHash: string
  role: string
  preferences: UserPreferences
  favorites: string[]
  recentSearches: string[]
  createdAt: string
}

export interface UserStore {
  ping(): Promise<void>
  findByEmail(email: string): Promise<StoredUser | null>
  findById(id: string): Promise<StoredUser | null>
  create(data: { email: string; name: string; passwordHash: string }): Promise<StoredUser>
  updateName(id: string, name: string): Promise<StoredUser | null>
  updatePassword(id: string, passwordHash: string): Promise<StoredUser | null>
  updatePreferences(id: string, preferences: Partial<UserPreferences>): Promise<StoredUser | null>
  addFavorite(id: string, country: string): Promise<StoredUser | null>
  removeFavorite(id: string, country: string): Promise<StoredUser | null>
  addRecentSearch(id: string, query: string): Promise<StoredUser | null>
  clearSearches(id: string): Promise<StoredUser | null>
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'system',
  language: 'en',
  units: 'metric',
  refreshIntervalMinutes: 10,
  notifications: { dataUpdates: true, breakingNews: true, alerts: true },
}

export class DuplicateEmailError extends Error {
  constructor() {
    super('An account with this email already exists')
    this.name = 'DuplicateEmailError'
  }
}

export function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    preferences: u.preferences,
    favorites: u.favorites,
    recentSearches: u.recentSearches,
    createdAt: u.createdAt,
  }
}
