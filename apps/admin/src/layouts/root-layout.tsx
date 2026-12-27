import { ContextMenuHost, ModalHost } from '@lobehub/ui'
import { Suspense } from 'react'
import { Outlet } from 'react-router'

import { DocumentTitleSync } from '~/hooks/use-document-title'
import { useI18n } from '~/i18n'
import { ModalRoot } from '~/ui/feedback/modal-imperative'
import { PageLoadingFrame } from '~/ui/page'

export function RootLayout() {
  return (
    <>
      <DocumentTitleSync />
      <Suspense fallback={<RouteLoadingFallback />}>
        <Outlet />
      </Suspense>
      <ModalHost />
      <ModalRoot />
      <ContextMenuHost />
    </>
  )
}

function RouteLoadingFallback() {
  const { t } = useI18n()
  return <PageLoadingFrame label={t('common.loading')} />
}
