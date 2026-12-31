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

/**
 * Answers a request for part of a file, which Apple's video player relies on and
 * Cloudflare's static files don't support. Only simple ranges; anything else gets the whole file.
 */
async function partial(request: Request, response: Response): Promise<Response> {
  const headers = new Headers(response.headers)
  headers.set('Accept-Ranges', 'bytes')
  const [, from, to] = request.headers.get('Range')?.match(/^bytes=(\d*)-(\d*)$/) ?? []
  if (request.method !== 'GET' || response.status !== 200 || !(from || to)) return new Response(response.body, { status: response.status, headers })

  const file = await response.arrayBuffer()
  const start = from ? Number(from) : Math.max(0, file.byteLength - Number(to))
  const end = from && to ? Math.min(Number(to), file.byteLength - 1) : file.byteLength - 1
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${file.byteLength}` } })
  headers.set('Content-Range', `bytes ${start}-${end}/${file.byteLength}`)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(file.slice(start, end + 1), { status: 206, headers })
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

  if (path.startsWith('/_share/')) {
    const file = await asset(env, request, path)
    return file && partial(request, file)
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
