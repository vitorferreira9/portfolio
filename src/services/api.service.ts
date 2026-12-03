import { env } from '../config/env'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly url: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export type RequestOptions = {
  /** Tempo de vida do cache no localStorage. 0 desliga. Padrão: VITE_API_CACHE_MINUTES. */
  cacheTtlMs?: number
  timeoutMs?: number
  /** Cancela só a espera deste chamador (o fetch compartilhado segue). */
  signal?: AbortSignal
  headers?: Record<string, string>
}

type CacheEntry<T> = { at: number; data: T }

const CACHE_PREFIX = 'api-cache:'

/**
 * Cliente HTTP base: timeout, erro tipado, deduplicação de requisições em voo
 * e cache em localStorage (evita estourar o limite de 60 req/h do GitHub sem token).
 */
export class ApiService {
  private readonly inFlight = new Map<string, Promise<unknown>>()

  constructor(
    private readonly baseUrl: string,
    private readonly defaults: { headers?: Record<string, string>; timeoutMs?: number } = {},
  ) {}

  get<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`
    const ttl = options.cacheTtlMs ?? env.cacheTtlMs

    const cached = ttl > 0 ? readCache<T>(url, ttl) : null
    if (cached !== null) return Promise.resolve(cached)

    let request = this.inFlight.get(url) as Promise<T> | undefined
    if (!request) {
      request = this.fetchJson<T>(url, options)
        .then((data) => {
          if (ttl > 0) writeCache(url, data)
          return data
        })
        .finally(() => this.inFlight.delete(url))
      this.inFlight.set(url, request)
    }
    return withSignal(request, options.signal)
  }

  private async fetchJson<T>(url: string, options: RequestOptions): Promise<T> {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? this.defaults.timeoutMs ?? 8000)

    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json', ...this.defaults.headers, ...options.headers },
        signal: controller.signal,
      })
      if (!res.ok) throw new ApiError(`${res.status} ${res.statusText}`, res.status, url)
      return (await res.json()) as T
    } catch (err) {
      if (err instanceof ApiError) throw err
      const reason = controller.signal.aborted ? 'tempo esgotado ou cancelado' : (err as Error).message
      throw new ApiError(reason, null, url)
    } finally {
      clearTimeout(timeout)
    }
  }
}

/**
 * A requisição é compartilhada entre quem pediu a mesma URL, então o `signal`
 * de um chamador só cancela a espera dele, nunca o fetch dos outros.
 */
function withSignal<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'))
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'))
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort))
  })
}

function readCache<T>(key: string, ttl: number): T | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key)
    if (!raw) return null
    const entry = JSON.parse(raw) as CacheEntry<T>
    return Date.now() - entry.at < ttl ? entry.data : null
  } catch {
    return null
  }
}

function writeCache<T>(key: string, data: T) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ at: Date.now(), data } satisfies CacheEntry<T>))
  } catch {
    // storage cheio ou bloqueado: segue sem cache
  }
}
