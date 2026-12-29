import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { Subscribe } from '../components/Subscribe'
import { getPostList } from '../lib/content'
import { seo } from '../lib/seo'
import { monthYear } from '../lib/site'

export const Route = createFileRoute('/')({
  loader: () => getPostList(),
  head: () => seo({ title: 'Blog', path: '/' }),
  component: Writing,
})

function Writing() {
  const posts = Route.useLoaderData()
  return (
    <Page current="/">
      <h1>Writing</h1>
      {posts.map((post) => (
        <article key={post.permalink} className="group relative">
          <h2>
            {/* after: stretches the title's link over the whole post, so the date and excerpt are clickable too. */}
            <a href={post.permalink} className="text-ink no-underline group-hover:underline after:absolute after:inset-0">
              {post.title}
            </a>
          </h2>
          <time className="text-caption text-muted" dateTime={post.ymd}>{monthYear(post.ymd)}</time>
          <div className="[&_a]:relative [&_a]:z-10" dangerouslySetInnerHTML={{ __html: post.excerptHtml }} />
        </article>
      ))}
      <Subscribe />
    </Page>
  )
}
