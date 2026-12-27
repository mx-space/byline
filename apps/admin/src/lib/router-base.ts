const base = import.meta.env.BASE_URL

export const ROUTER_BASENAME = base.startsWith('/')
  ? base.replace(/\/+$/, '')
  : '/admin'

export const appPath = (path: string) =>
  `${ROUTER_BASENAME}${path.startsWith('/') ? path : `/${path}`}`

export const appUrl = (path: string) =>
  `${window.location.origin}${appPath(path)}`

export const routeFromPathname = (pathname: string) =>
  ROUTER_BASENAME && pathname.startsWith(ROUTER_BASENAME)
    ? pathname.slice(ROUTER_BASENAME.length) || '/'
    : pathname

// Links issued while the admin used a hash router look like /admin/#/posts/edit?id=1.
export function legacyHashLocation(
  href: string,
  basename = ROUTER_BASENAME,
): string | null {
  const url = new URL(href)
  if (!url.hash.startsWith('#/')) return null
  const route = new URL(url.hash.slice(1), url.origin)
  url.searchParams.forEach((value, key) => {
    if (!route.searchParams.has(key)) route.searchParams.append(key, value)
  })
  return `${basename}${route.pathname}${route.search}`
}
