import { SITE_URL, isoMidnight } from './site'

type Seo = {
  title: string
  path: string
  description?: string
  post?: { ymd: string; author?: string | null }
}

/** Also the description of pages that have none. */
const SITE_NAME = 'Yitong Zhang'

/**
 * Head tags for a page. The browser title is always "Yitong Zhang" (set in
 * __root.tsx); `title` is the page's own name, shown when its link is shared.
 */
export function seo({ title, path, description = SITE_NAME, post }: Seo) {
  const url = SITE_URL + path
  const share = __SHARE__[path] // made by scripts/share.mjs
  const published = post && isoMidnight(post.ymd)
  const meta: Array<Record<string, string> | false | '' | undefined | null> = [
    description && { name: 'description', content: description },
    post?.author && { name: 'author', content: post.author },
    { property: 'og:locale', content: 'en_US' },
    { property: 'og:type', content: post ? 'article' : 'website' },
    { property: 'og:title', content: title },
    description && { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:image', content: __SHARE_ORIGIN__ + share.image },
    { property: 'og:image:type', content: 'image/png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: title },
    { property: 'og:video', content: __SHARE_ORIGIN__ + share.video },
    { property: 'og:video:type', content: 'video/mp4' },
    { property: 'og:video:width', content: '1200' },
    { property: 'og:video:height', content: '630' },
    published && { property: 'article:published_time', content: published },
    published && { property: 'article:modified_time', content: published },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    description && { name: 'twitter:description', content: description },
  ]

  const jsonLd = post
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        author: post.author ? { '@type': 'Person', name: post.author } : undefined,
        dateModified: published,
        datePublished: published,
        description,
        headline: title,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        url,
      }
    : { '@context': 'https://schema.org', '@type': 'WebPage', description, headline: title, url }

  return {
    meta: meta.filter((m): m is Record<string, string> => Boolean(m)),
    links: [{ rel: 'canonical', href: url }],
    scripts: [{ type: 'application/ld+json', children: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }],
  }
}
