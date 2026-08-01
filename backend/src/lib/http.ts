const DEFAULT_RETRIES = 3
const MAX_CONCURRENCY = 2

let inFlight = 0
const waiters: Array<() => void> = []

async function acquire(): Promise<void> {
  if (inFlight < MAX_CONCURRENCY) {
    inFlight += 1
    return
  }
  await new Promise<void>((resolve) => waiters.push(resolve))
}

function release(): void {
  inFlight -= 1
  if (inFlight < MAX_CONCURRENCY && waiters.length > 0) {
    const next = waiters.shift()
    if (next) {
      inFlight += 1
      next()
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function delayForAttempt(attempt: number): number {
  const base = 250 * Math.pow(2, attempt)
  const jitter = Math.random() * 200
  return base + jitter
}

/**
 * Fetch JSON from the upstream API with bounded concurrency,
 * exponential backoff retries and a timeout.
 */
export async function fetchJson<T>(url: string, retries = DEFAULT_RETRIES, timeoutMs = 30_000): Promise<T> {
  await acquire()
  try {
    let lastError: Error | undefined
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeoutMs)
      try {
        const res = await fetch(url, { signal: controller.signal, headers: { accept: 'application/json' } })
        if (res.status === 429) {
          const retryAfter = Number(res.headers.get('retry-after')) * 1000 || 2_000
          await sleep(retryAfter)
          throw new Error(`rate limited (attempt ${attempt})`)
        }
        if (res.status === 404) throw new Error(`not found: ${url}`)
        if (!res.ok) throw new Error(`upstream ${res.status} for ${url}`)
        return (await res.json()) as T
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err))
        if (attempt < retries) await sleep(delayForAttempt(attempt))
      } finally {
        clearTimeout(timer)
      }
    }
    throw lastError ?? new Error(`fetch failed for ${url}`)
  } finally {
    release()
  }
}

