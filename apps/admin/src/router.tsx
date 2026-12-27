import type { RouteObject } from 'react-router'
import { createBrowserRouter, Navigate } from 'react-router'
import type { AppRoute, RedirectEntry } from 'virtual:admin-routes'
import { publicRoutes, redirects, shellRoutes } from 'virtual:admin-routes'

import { ProtectedLayout } from './layouts/protected-layout'
import { RootLayout } from './layouts/root-layout'
import { LegacyStaticRedirect } from './lib/legacy-redirects'
import { legacyHashLocation, ROUTER_BASENAME } from './lib/router-base'

function toRouteObject(route: AppRoute): RouteObject {
  return {
    path: route.path,
    Component: route.element,
    children: route.children?.map(toRouteObject),
  }
}

function redirectToRouteObject(entry: RedirectEntry): RouteObject | null {
  if (entry.to) {
    return {
      path: entry.from,
      element: <LegacyStaticRedirect to={entry.to} />,
    }
  }
  if (entry.element) {
    return { path: entry.from, Component: entry.element }
  }
  return null
}

const routeTree: RouteObject[] = [
  {
    Component: RootLayout,
    children: [
      ...publicRoutes.map(toRouteObject),
      ...redirects
        .map(redirectToRouteObject)
        .filter((entry): entry is RouteObject => entry !== null),
      {
        Component: ProtectedLayout,
        children: [
          { index: true, element: <Navigate replace to="/dashboard" /> },
          ...shellRoutes.map(toRouteObject),
          { path: '*', element: <Navigate replace to="/dashboard" /> },
        ],
      },
    ],
  },
]

const legacyLocation = legacyHashLocation(window.location.href)
if (legacyLocation) window.history.replaceState(null, '', legacyLocation)

export const appRouter = createBrowserRouter(routeTree, {
  basename: ROUTER_BASENAME || '/',
})
