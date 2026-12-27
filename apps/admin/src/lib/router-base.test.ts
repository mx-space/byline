import { describe, expect, it } from 'vitest'

import { legacyHashLocation } from './router-base'

describe('legacyHashLocation', () => {
  it('moves a hash route under the basename', () => {
    expect(
      legacyHashLocation(
        'https://cms.example/admin/#/posts/edit?draftId=1&id=9',
        '/admin',
      ),
    ).toBe('/admin/posts/edit?draftId=1&id=9')
  })

  it('keeps outer query params the hash route does not set', () => {
    expect(
      legacyHashLocation(
        'https://cms.example/admin/?error=denied&from=x#/login?from=%2Fposts',
        '/admin',
      ),
    ).toBe('/admin/login?from=%2Fposts&error=denied')
  })

  it('ignores in-page anchors and plain paths', () => {
    expect(
      legacyHashLocation(
        'https://cms.example/admin/ai/overview/1#locale-meta',
        '/admin',
      ),
    ).toBeNull()
    expect(
      legacyHashLocation('https://cms.example/admin/posts', '/admin'),
    ).toBeNull()
  })

  it('works without a basename', () => {
    expect(legacyHashLocation('http://localhost:9528/#/drafts', '')).toBe(
      '/drafts',
    )
  })
})
