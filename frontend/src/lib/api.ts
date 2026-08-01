import type { ApiError } from '@/types'

const API_BASE = import.meta.env.VITE_API_URL ?? ''

export const API_URL = `${API_BASE}/api`

interface ApiClientOptions {
  method?: string
  body?: unknown
  token?: string | null
  signal?: AbortSignal
}

export class ApiClientError extends Error {
  status: number
  detail?: string

  constructor(status: number, message: string, detail?: string) {
    super(message)
    this.status = status
    this.detail = detail
  }
}

export function notifyUnauthorized(): void {
  window.dispatchEvent(new CustomEvent('covidy:unauthorized'))
}

export async function api<T>(path: string, options: ApiClientOptions = {}): Promise<T> {
  const headers: Record<string, string> = { accept: 'application/json' }
  if (options.body !== undefined) headers['content-type'] = 'application/json'
  if (options.token) headers.authorization = `Bearer ${options.token}`

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    throw new ApiClientError(0, 'You appear to be offline. Check your connection and try again.')
  }

  if (res.status === 401) notifyUnauthorized()

  if (!res.ok) {
    let payload: ApiError = { error: `Request failed (${res.status})` }
    try {
      payload = (await res.json()) as ApiError
    } catch {
      // keep default payload
    }
    throw new ApiClientError(res.status, payload.error ?? `Request failed (${res.status})`, payload.detail)
  }

  return (await res.json()) as T
}

export function getToken(): string | null {
  return localStorage.getItem('covidy_token')
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem('covidy_token', token)
  else localStorage.removeItem('covidy_token')
}

export function get<T>(path: string, options: Omit<ApiClientOptions, 'method' | 'body'> = {}): Promise<T> {
  return api<T>(path, { ...options, token: options.token ?? getToken() })
}

export function post<T>(path: string, body?: unknown, token?: string | null): Promise<T> {
  return api<T>(path, { method: 'POST', body, token: token ?? getToken() })
}

export function put<T>(path: string, body?: unknown, token?: string | null): Promise<T> {
  return api<T>(path, { method: 'PUT', body, token: token ?? getToken() })
}

export function del<T>(path: string, token?: string | null): Promise<T> {
  return api<T>(path, { method: 'DELETE', token: token ?? getToken() })
}
