import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it, vi } from 'vitest'

import { RootLayout } from '~/layouts/root-layout'
import { AppProviders } from '~/providers'

import { presentChangePassword } from './ChangePasswordModal'

vi.mock('~/hooks/use-document-title', () => ({ DocumentTitleSync: () => null }))
vi.mock('~/api/users', () => ({
  getMe: async () => ({ username: 'arvinxx', email: 'a@example.com' }),
}))

describe('ChangePasswordModal', () => {
  it('marks its fields so password managers can fill and save them', async () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    const router = createMemoryRouter(
      [{ Component: RootLayout, children: [{ path: '/', element: null }] }],
      { initialEntries: ['/'] },
    )
    try {
      await act(async () =>
        root.render(
          <AppProviders>
            <RouterProvider router={router} />
          </AppProviders>,
        ),
      )
      await act(async () => {
        void presentChangePassword()
      })
      const username = await vi.waitFor(() => {
        const el = document.querySelector<HTMLInputElement>(
          'input[autocomplete="username"]',
        )
        expect(el?.value).toBe('arvinxx')
        return el!
      })
      const form = username.closest('form')!
      const passwords = [
        ...form.querySelectorAll<HTMLInputElement>('input[type="password"]'),
      ].map((input) => input.getAttribute('autocomplete'))
      expect(passwords).toEqual([
        'current-password',
        'new-password',
        'new-password',
      ])
    } finally {
      await act(async () => root.unmount())
      container.remove()
    }
  })
})
