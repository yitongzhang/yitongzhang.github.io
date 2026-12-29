import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { NotFound } from './components/NotFound'

// Pages whose route is still /name.html. For everything else it is /name.
const HTML_PAGES = new Set(['/game', '/thanks'])

/**
 * The Worker serves each page both with and without .html (src/server.ts), but a
 * page has only one route. Match either address to it, or the browser swaps the
 * served page for "Page not found" once it hydrates.
 */
export function routePath(pathname: string): string {
  if (HTML_PAGES.has(pathname)) return `${pathname}.html`
  const bare = pathname.match(/^(.*\/)index\.html$/)?.[1] ?? pathname.replace(/^(\/[^/]+)\.html$/, '$1')
  return HTML_PAGES.has(bare) ? pathname : bare
}

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // Legacy URLs mix "/oldsite/" and "/game.html"; keep each exactly as written.
    trailingSlash: 'preserve',
    rewrite: {
      input: ({ url }) => {
        url.pathname = routePath(url.pathname)
        return url
      },
    },
    defaultNotFoundComponent: NotFound,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
