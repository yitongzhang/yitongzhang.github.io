import type { ReactNode } from 'react'
import { Asset, HeadContent, Outlet, Scripts, createRootRoute, useTags } from '@tanstack/react-router'
import stylesheet from '../styles/site.css?url'
import inlineStyles from '../styles/site.css?inline'
import { faviconShift } from '../lib/faviconShift'
import { SITE_URL } from '../lib/site'

// Browsers that support it fetch a page when its link is hovered or pressed, so
// it's already there on click. Others ignore this.
const PREFETCH = JSON.stringify({
  prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: ['/oldsite*', '/feed*', '/assets/*'] } }] }, eagerness: 'moderate' }],
})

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
      // An orange dot, 13px wide, centered in the 16px icon.
      // Browsers hold on to icons, so raise v when the dot changes.
      { rel: 'icon', href: '/favicon.ico?v=4', sizes: '32x32' },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=4', sizes: 'any' },
      { rel: 'apple-touch-icon', sizes: '180x180', href: '/img/favicon/apple-touch-icon.png' },
      { rel: 'manifest', href: '/img/favicon/manifest.json' },
      { rel: 'alternate', type: 'application/atom+xml', href: `${SITE_URL}/feed.xml` },
    ],
    // Small enough to send inside each page, which saves a request before anything shows.
    styles: import.meta.env.DEV ? [] : [{ children: inlineStyles }],
    scripts: [
      { type: 'speculationrules', children: PREFETCH },
      { src: 'https://plausible.io/js/plausible.js', async: true, defer: true, 'data-domain': 'zhayitong.com' },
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
        <script dangerouslySetInnerHTML={{ __html: faviconShift }} />
        {import.meta.env.DEV && <Scripts />}
      </body>
    </html>
  )
}
