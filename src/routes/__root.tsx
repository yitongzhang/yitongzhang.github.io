import type { ReactNode } from 'react'
import { Asset, HeadContent, Outlet, Scripts, createRootRoute, useTags } from '@tanstack/react-router'
import stylesheet from '../styles/site.css?url'
import inlineStyles from '../styles/site.css?inline'
import labelFont from '../fonts/label.woff2?url'
import { favicon } from '../lib/favicon'
import { SITE_URL } from '../lib/site'

// Browsers that support it fetch a page when its link is hovered or pressed, so
// it's already there on click. Others ignore this.
const PREFETCH = JSON.stringify({
  prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: ['/oldsite*', '/feed*', '/assets/*'] } }] }, eagerness: 'moderate' }],
})

// Visitor counts. Added once the page has loaded, because the browser tab keeps
// its loading spinner going until every script in the page has arrived.
const ANALYTICS = `addEventListener('load', () => setTimeout(() => {
  const script = document.createElement('script')
  script.src = 'https://plausible.io/js/plausible.js'
  script.dataset.domain = 'zhayitong.com'
  document.head.append(script)
}))`

// Clicking a link with data-copy copies that text. If the browser can't copy, the link opens as usual.
const COPY = `document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-copy]')
  if (!link || !navigator.clipboard) return
  event.preventDefault()
  navigator.clipboard.writeText(link.dataset.copy).catch(() => { location.href = link.href })
})`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
      { title: 'Yitong Zhang' },
      { name: 'msapplication-config', content: '/img/favicon/browserconfig.xml' },
      { name: 'theme-color', content: '#000000' },
    ],
    links: [
      ...(import.meta.env.DEV ? [{ rel: 'stylesheet', href: stylesheet }] : []),
      // Every page has label text, so fetch its font right away.
      { rel: 'preload', as: 'font', type: 'font/woff2', href: labelFont, crossOrigin: 'anonymous' },
      ...favicon.links,
      { rel: 'apple-touch-icon', sizes: '180x180', href: '/img/favicon/apple-touch-icon.png' },
      { rel: 'manifest', href: '/img/favicon/manifest.json' },
      { rel: 'alternate', type: 'application/atom+xml', href: `${SITE_URL}/feed.xml` },
    ],
    // Small enough to send inside each page, which saves a request before anything shows.
    styles: import.meta.env.DEV ? [] : [{ children: inlineStyles }],
    scripts: [
      { type: 'speculationrules', children: PREFETCH },
      { children: ANALYTICS },
      { children: COPY },
    ],
  }),
  shellComponent: Document,
  component: Outlet,
})

/**
 * Nothing on the site needs React in the browser, so the built pages are plain
 * HTML and skip its 140 KB. If a page ever becomes interactive, render
 * <HeadContent /> and <Scripts /> always, as in development.
 */
function StaticHead() {
  return useTags()
    .filter((tag) => !(tag.tag === 'link' && tag.attrs?.rel === 'modulepreload'))
    .map((tag) => <Asset {...tag} key={JSON.stringify(tag)} />)
}

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {import.meta.env.DEV ? <HeadContent /> : <StaticHead />}
      </head>
      <body>
        {children}
        <script dangerouslySetInnerHTML={{ __html: favicon.script }} />
        {import.meta.env.DEV && <Scripts />}
      </body>
    </html>
  )
}
