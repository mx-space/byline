import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import Fastify from 'fastify'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

const assetDir = vi.hoisted(() => {
  const fs = require('node:fs') as typeof import('node:fs')
  const os = require('node:os') as typeof import('node:os')
  const p = require('node:path') as typeof import('node:path')
  return fs.mkdtempSync(p.join(os.tmpdir(), 'byline-admin-spa-'))
})

vi.mock('~/constants/path.constant', () => ({
  ADMIN_ASSET_DIR: assetDir,
  ADMIN_MOUNT_PATH: '/admin',
}))

vi.mock('~/modules/configs/configs.service', () => ({
  ConfigsService: class {},
}))

const { registerAdminSpa } = await import('~/common/adapters/admin-spa.adapter')

describe('registerAdminSpa', () => {
  const fastify = Fastify()

  beforeAll(async () => {
    writeFileSync(
      path.join(assetDir, 'index.html'),
      '<html><head></head><body></body></html>',
    )
    mkdirSync(path.join(assetDir, 'js'))
    writeFileSync(path.join(assetDir, 'js', 'index.js'), 'export {}')
    const app = {
      getHttpAdapter: () => ({ getInstance: () => fastify }),
      get: () => ({ get: async () => ({ webUrl: '' }) }),
    }
    registerAdminSpa(app as never)
    await fastify.ready()
  })

  afterAll(async () => {
    await fastify.close()
    rmSync(assetDir, { recursive: true, force: true })
  })

  it('serves the entry at the mount root', async () => {
    const res = await fastify.inject('/admin/')
    expect(res.statusCode).toBe(200)
    expect(res.headers['content-type']).toContain('text/html')
  })

  it('serves built assets', async () => {
    const res = await fastify.inject('/admin/js/index.js')
    expect(res.statusCode).toBe(200)
  })

  it('serves the entry for client routes so the browser router can take over', async () => {
    const res = await fastify.inject(
      '/admin/posts/edit?draftId=219007945860452352',
    )
    expect(res.statusCode).toBe(200)
    expect(res.headers['content-type']).toContain('text/html')
  })

  it('still 404s a missing asset', async () => {
    const res = await fastify.inject('/admin/posts/js/index.js')
    expect(res.statusCode).toBe(404)
  })
})
