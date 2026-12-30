// Worker entry. Serves prerendered files the way GitHub Pages did, so every
// existing URL keeps working, then hands anything else to TanStack Start.
//
//   /game.html      -> the file itself (200)
//   /game           -> game.html (200, no redirect)
//   /work.html      -> 301 /work (same for /about; needs run_worker_first in wrangler.jsonc)
//   /log/           -> 301 / (the food and workout log is gone)
//   /thanks.html    -> 301 / (the email list is gone)
//   /feed           -> feed.xml (200)
//   /2024/02/01/arc-alignment(.html) -> 301 /arc-alignment (posts' old URLs)
import handler from '@tanstack/react-start/server-entry'
import { postRedirects } from './lib/posts'

interface Env {
  ASSETS: Fetcher
}

const REDIRECTS: Record<string, string> = {
  '/DIARY.html': '/',
  '/log': '/',
  '/log/': '/',
  '/log/index.html': '/',
  '/thanks': '/',
  '/thanks.html': '/',
  '/about.html': '/about',
  '/work.html': '/work',
  ...postRedirects,
}

const ALIASES: Record<string, string> = {
  '/feed': '/feed.xml',
}

async function asset(env: Env, request: Request, pathname: string): Promise<Response | null> {
  const url = new URL(request.url)
  url.pathname = pathname
  const response = await env.ASSETS.fetch(new Request(url, request))
  // 304 means the visitor's copy is still current, not that the file is missing.
  return response.ok || response.status === 304 ? response : null
}

export async function serveLegacy(request: Request, env: Env): Promise<Response | null> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null
  const url = new URL(request.url)
  const path = decodeURIComponent(url.pathname)

  const redirect = REDIRECTS[path]
  if (redirect) {
    url.pathname = redirect // keeps the query string, e.g. ?ref= on shared links
    return Response.redirect(url.toString(), 301)
  }

  const alias = ALIASES[path]
  if (alias) return asset(env, request, alias)

  if (path.endsWith('/')) return asset(env, request, `${path}index.html`)

  // Paths with an extension were already tried as static files before the Worker ran.
  if (/\.[A-Za-z0-9]+$/.test(path.split('/').pop()!)) return null

  const page = await asset(env, request, `${path}.html`)
  if (page) return page
  if (await asset(env, request, `${path}/index.html`)) {
    url.pathname = `${url.pathname}/`
    return Response.redirect(url.toString(), 301)
  }
  return null
}

export default {
  async fetch(request: Request, env: Env) {
    return (await serveLegacy(request, env)) ?? handler.fetch(request)
  },
}
