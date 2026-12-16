import type pkg from 'pg'

export function resilientPoolConfig(config: pkg.PoolConfig): pkg.PoolConfig {
  return {
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10_000,
    ...config,
  }
}

export async function waitForPostgres(
  pool: Pick<pkg.Pool, 'connect'>,
  options: {
    attempts: number
    delayMs: number
    onRetry?: (error: unknown, attempt: number) => void
  },
): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    try {
      const client = await pool.connect()
      client.release()
      return
    } catch (error) {
      if (attempt >= options.attempts) throw error
      options.onRetry?.(error, attempt)
      await new Promise((resolve) => setTimeout(resolve, options.delayMs))
    }
  }
}
