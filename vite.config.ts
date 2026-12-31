import { readdirSync, readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import contentCollections from '@content-collections/vite'
import { parse } from 'yaml'
import { buildImages } from './scripts/images.mjs'
import { buildShare } from './scripts/share.mjs'

// Every page is prerendered to a static file; src/server.ts maps /post-name to post-name.html.
const posts = readdirSync('_posts')
  .filter((f) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(f))
  .map((f) => parse(readFileSync(`_posts/${f}`, 'utf8').split(/^---$/m)[1]) as { title: string; permalink: string })

// Every page and the title its share preview shows. A new page goes here; a new post needs nothing.
const titles: Record<string, string> = {
  '/': 'Writing',
  '/work': 'Work',
  '/about': 'About Yitong',
  '/game.html': 'Game',
  ...Object.fromEntries(posts.map((post) => [post.permalink, post.title])),
}

// Static pages from older versions of the site, listed in the sitemap like before.
const oldsitePages = (readdirSync('public/oldsite', { recursive: true }) as string[])
  .filter((f) => f.endsWith('.html'))
  .map((f) => '/' + relative('public', `public/oldsite/${f}`).replaceAll('\\', '/'))
  .sort()

const pages = [...Object.keys(titles), '/feed.xml', '/sitemap.xml']

export default defineConfig({
  define: {
    __OLDSITE_PAGES__: JSON.stringify(oldsitePages),
    __IMAGES__: JSON.stringify(await buildImages()),
    __SHARE__: JSON.stringify(await buildShare(titles)),
    // Share previews need full addresses. The preview site sets this to its own.
    __SHARE_ORIGIN__: JSON.stringify(process.env.SHARE_ORIGIN ?? 'https://zhayitong.com'),
  },
  build: { assetsDir: '_build' },
  plugins: [
    contentCollections(),
    tailwindcss(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart({
      prerender: { enabled: true, autoSubfolderIndex: false, crawlLinks: false, failOnError: true },
      pages: pages.map((path) => ({ path })),
    }),
    viteReact(),
  ],
})
