import net from 'node:net'

import pkg from 'pg'
import { afterEach, describe, expect, it } from 'vitest'

import {
  resilientPoolConfig,
  waitForPostgres,
} from '~/processors/database/pg-pool-config'

const { Pool } = pkg

async function startSilentServer() {
  const sockets = new Set<net.Socket>()
  let accepted = 0
  const server = net.createServer((socket) => {
    accepted++
    sockets.add(socket)
    socket.on('close', () => sockets.delete(socket))
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as net.AddressInfo
  return {
    port,
    accepted: () => accepted,
    close: () =>
      new Promise<void>((resolve) => {
        for (const socket of sockets) socket.destroy()
        server.close(() => resolve())
      }),
  }
}

function silentPool(port: number, overrides: pkg.PoolConfig = {}) {
  return new Pool(
    resilientPoolConfig({
      host: '127.0.0.1',
      port,
      user: 'byline',
      password: 'byline',
      database: 'byline',
      max: 1,
      ...overrides,
    }),
  )
}

describe('resilientPoolConfig', () => {
  const cleanups: Array<() => Promise<void>> = []

  afterEach(async () => {
    while (cleanups.length) await cleanups.pop()!()
  })

  it('fails a query instead of hanging when the server never answers', async () => {
    const server = await startSilentServer()
    const pool = silentPool(server.port)
    pool.on('error', () => {})
    cleanups.push(() => pool.end(), server.close)

    const started = Date.now()
    await expect(pool.query('select 1')).rejects.toThrow(/timeout/i)
    expect(Date.now() - started).toBeLessThan(8_000)
  }, 10_000)
})

describe('waitForPostgres', () => {
  it('retries a failing connect until it succeeds', async () => {
    let calls = 0
    const retried: number[] = []
    const pool = {
      connect: async () => {
        calls++
        if (calls < 3) throw new Error('connect ETIMEDOUT')
        return { release: () => {} }
      },
    } as unknown as pkg.Pool

    await waitForPostgres(pool, {
      attempts: 5,
      delayMs: 1,
      onRetry: (_error, attempt) => retried.push(attempt),
    })

    expect(calls).toBe(3)
    expect(retried).toEqual([1, 2])
  })

  it('gives up after the last attempt against an unresponsive server', async () => {
    const server = await startSilentServer()
    const pool = silentPool(server.port, { connectionTimeoutMillis: 200 })
    pool.on('error', () => {})

    try {
      await expect(
        waitForPostgres(pool, { attempts: 3, delayMs: 1 }),
      ).rejects.toThrow(/timeout/i)
      expect(server.accepted()).toBe(3)
    } finally {
      await server.close()
      await pool.end()
    }
  }, 10_000)
})
