import type { NextFunction, Request, Response } from 'express'
import { verifyToken, type JwtPayload } from './jwt.js'

export interface AuthedRequest extends Request {
  auth?: JwtPayload
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    res.status(401).json({ error: 'Authentication required' })
    return
  }
  const payload = verifyToken(token)
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired token' })
    return
  }
  req.auth = payload
  next()
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (req.auth?.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required' })
    return
  }
  next()
}

/** Extracts bearer token for optional auth (public routes that personalise). */
export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (token) req.auth = verifyToken(token) ?? undefined
  next()
}
