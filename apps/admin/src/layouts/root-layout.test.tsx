import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { createMemoryRouter, useLocation, useNavigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it, vi } from 'vitest'

import { AppProviders } from '~/providers'
import { present, useModal } from '~/ui/feedback/modal-imperative'

import { RootLayout } from './root-layout'

vi.mock('~/hooks/use-document-title', () => ({ DocumentTitleSync: () => null }))

function NavigatingModal() {
  const navigate = useNavigate()
  const modal = useModal()
  return (
    <button
      data-testid="modal-go"
      onClick={() => {
        modal.close()
        navigate('/login')
      }}
      type="button"
    >
      go
    </button>
  )
}

function CurrentPath() {
  return <span data-testid="path">{useLocation().pathname}</span>
}

describe('RootLayout', () => {
  it('renders imperative modals inside the router so they can navigate', async () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    const router = createMemoryRouter(
      [
        {
          Component: RootLayout,
          children: [
            { path: '/setting/account', Component: CurrentPath },
            { path: '/login', Component: CurrentPath },
          ],
        },
      ],
      { initialEntries: ['/setting/account'] },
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
        present(NavigatingModal, {})
      })
      const go = await vi.waitFor(() => {
        const el = document.querySelector<HTMLButtonElement>(
          '[data-testid="modal-go"]',
        )
        expect(el).not.toBeNull()
        return el!
      })
      await act(async () => go.click())
      await vi.waitFor(() =>
        expect(
          container.querySelector('[data-testid="path"]')?.textContent,
        ).toBe('/login'),
      )
    } finally {
      await act(async () => root.unmount())
      container.remove()
    }
  })
})
