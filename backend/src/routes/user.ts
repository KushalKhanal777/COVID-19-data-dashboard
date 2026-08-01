import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { requireAuth, type AuthedRequest } from '../auth/middleware.js'
import { signToken } from '../auth/jwt.js'
import { getUserStore } from '../db/index.js'
import { DuplicateEmailError, toPublicUser } from '../db/types.js'
import type { UserPreferences } from '../types.js'

export const userRouter = Router()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_PASSWORD_LENGTH = 128
const MAX_NAME_LENGTH = 60

async function currentUser(req: AuthedRequest) {
  const store = await getUserStore()
  return store.findById(req.auth!.sub)
}

/* ------------------------------ auth ------------------------------ */

userRouter.post('/auth/register', async (req, res) => {
  const { email, name, password } = req.body ?? {}
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    res.status(400).json({ error: 'A valid email address is required' })
    return
  }
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > MAX_NAME_LENGTH) {
    res.status(400).json({ error: `Name must be between 2 and ${MAX_NAME_LENGTH} characters` })
    return
  }
  if (typeof password !== 'string' || password.length < 6 || password.length > MAX_PASSWORD_LENGTH) {
    res.status(400).json({ error: `Password must be between 6 and ${MAX_PASSWORD_LENGTH} characters` })
    return
  }
  const store = await getUserStore()
  const existing = await store.findByEmail(email)
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' })
    return
  }
  const passwordHash = await bcrypt.hash(password, 10)
  try {
    const user = await store.create({ email, name, passwordHash })
    const token = signToken({ sub: user.id, email: user.email, name: user.name, role: user.role })
    res.status(201).json({ token, user: toPublicUser(user) })
  } catch (err) {
    if (err instanceof DuplicateEmailError) {
      res.status(409).json({ error: 'An account with this email already exists' })
      return
    }
    throw err
  }
})

userRouter.post('/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Email and password are required' })
    return
  }
  const store = await getUserStore()
  const user = await store.findByEmail(email)
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid email or password' })
    return
  }
  const token = signToken({ sub: user.id, email: user.email, name: user.name, role: user.role })
  res.json({ token, user: toPublicUser(user) })
})

userRouter.get('/auth/me', requireAuth, async (req: AuthedRequest, res) => {
  const user = await currentUser(req)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ user: toPublicUser(user) })
})

/* ------------------------------ profile & password ------------------------------ */

userRouter.put('/user/profile', requireAuth, async (req: AuthedRequest, res) => {
  const { name } = req.body ?? {}
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > MAX_NAME_LENGTH) {
    res.status(400).json({ error: `Name must be between 2 and ${MAX_NAME_LENGTH} characters` })
    return
  }
  const store = await getUserStore()
  const user = await store.updateName(req.auth!.sub, name.trim())
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ user: toPublicUser(user) })
})

userRouter.put('/user/password', requireAuth, async (req: AuthedRequest, res) => {
  const { currentPassword, newPassword } = req.body ?? {}
  if (typeof currentPassword !== 'string' || currentPassword.length === 0) {
    res.status(400).json({ error: 'Current password is required' })
    return
  }
  if (typeof newPassword !== 'string' || newPassword.length < 6 || newPassword.length > MAX_PASSWORD_LENGTH) {
    res.status(400).json({ error: `New password must be between 6 and ${MAX_PASSWORD_LENGTH} characters` })
    return
  }
  const store = await getUserStore()
  const user = await store.findById(req.auth!.sub)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    res.status(400).json({ error: 'Current password is incorrect' })
    return
  }
  const passwordHash = await bcrypt.hash(newPassword, 10)
  const updated = await store.updatePassword(req.auth!.sub, passwordHash)
  if (!updated) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ user: toPublicUser(updated) })
})

/* ------------------------------ preferences ------------------------------ */

const VALID_THEMES = ['light', 'dark', 'system']
const VALID_UNITS = ['metric', 'imperial']
const VALID_LANGUAGES = ['en', 'es', 'fr', 'de', 'hi', 'zh', 'pt']

userRouter.put('/user/preferences', requireAuth, async (req: AuthedRequest, res) => {
  const store = await getUserStore()
  const body = (req.body ?? {}) as Partial<UserPreferences>
  const prefs: Partial<UserPreferences> = {}
  if (typeof body.theme === 'string' && VALID_THEMES.includes(body.theme)) prefs.theme = body.theme as UserPreferences['theme']
  if (typeof body.language === 'string' && VALID_LANGUAGES.includes(body.language)) prefs.language = body.language
  if (typeof body.units === 'string' && VALID_UNITS.includes(body.units)) prefs.units = body.units as UserPreferences['units']
  if (typeof body.refreshIntervalMinutes === 'number' && Number.isFinite(body.refreshIntervalMinutes)) {
    prefs.refreshIntervalMinutes = Math.min(Math.max(Math.round(body.refreshIntervalMinutes), 1), 120)
  }
  if (body.notifications && typeof body.notifications === 'object') {
    const n = body.notifications as Record<string, unknown>
    const notifications = {} as UserPreferences['notifications']
    if (typeof n.dataUpdates === 'boolean') notifications.dataUpdates = n.dataUpdates
    if (typeof n.breakingNews === 'boolean') notifications.breakingNews = n.breakingNews
    if (typeof n.alerts === 'boolean') notifications.alerts = n.alerts
    prefs.notifications = notifications
  }
  const user = await store.updatePreferences(req.auth!.sub, prefs)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ user: toPublicUser(user) })
})

/* ------------------------------ favorites ------------------------------ */

userRouter.get('/user/favorites', requireAuth, async (req: AuthedRequest, res) => {
  const user = await currentUser(req)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ favorites: user.favorites })
})

userRouter.post('/user/favorites/:country', requireAuth, async (req: AuthedRequest, res) => {
  const store = await getUserStore()
  const user = await store.addFavorite(req.auth!.sub, String(req.params.country))
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ favorites: user.favorites })
})

userRouter.delete('/user/favorites/:country', requireAuth, async (req: AuthedRequest, res) => {
  const store = await getUserStore()
  const user = await store.removeFavorite(req.auth!.sub, String(req.params.country))
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ favorites: user.favorites })
})

/* ------------------------------ recent searches ------------------------------ */

userRouter.get('/user/searches', requireAuth, async (req: AuthedRequest, res) => {
  const user = await currentUser(req)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ searches: user.recentSearches })
})

userRouter.post('/user/searches', requireAuth, async (req: AuthedRequest, res) => {
  const { query } = req.body ?? {}
  if (typeof query !== 'string' || !query.trim()) {
    res.status(400).json({ error: 'Query is required' })
    return
  }
  const store = await getUserStore()
  const user = await store.addRecentSearch(req.auth!.sub, query.trim())
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ searches: user.recentSearches })
})

userRouter.delete('/user/searches', requireAuth, async (req: AuthedRequest, res) => {
  const store = await getUserStore()
  const user = await store.clearSearches(req.auth!.sub)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ searches: user.recentSearches })
})
