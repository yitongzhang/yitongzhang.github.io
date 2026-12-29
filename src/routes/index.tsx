import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { getPostList } from '../lib/content'
import { seo } from '../lib/seo'
import { monthYear } from '../lib/site'

export const Route = createFileRoute('/')({
  loader: () => getPostList(),
  head: () => seo({ title: 'Yitong Zhang', path: '/' }),
  component: Writing,
})

function Writing() {
  const posts = Route.useLoaderData()
  return (
    <Page current="/">
      <h1>Writing</h1>
      {posts.map((post) => (
        <article key={post.permalink} className="relative">
          {/* Title and date flow as one line of text. The row carries the h2's usual margins. */}
          <div className="mt-10 mb-1">
            <h2 className="inline">
              {/* after: stretches the title's link over the whole post, so the date and excerpt are clickable too. */}
              <a href={post.permalink} className="after:absolute after:inset-0">
                {post.title}
              </a>
            </h2>{' '}
            <time className="ml-1 whitespace-nowrap text-caption text-muted" dateTime={post.ymd}>{monthYear(post.ymd)}</time>
          </div>
          <div className="[&_a]:relative [&_a]:z-10" dangerouslySetInnerHTML={{ __html: post.excerptHtml }} />
        </article>
      ))}
    </Page>
  )
}
