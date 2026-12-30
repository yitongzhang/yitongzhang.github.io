import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { TitleRow } from '../components/TitleRow'
import { getPostList } from '../lib/content'
import { seo } from '../lib/seo'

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
          <TitleRow
            title={
              // after: stretches the title's link over the whole post, so the date and excerpt are clickable too.
              <a href={post.permalink} className="after:absolute after:inset-0">
                {post.title}
              </a>
            }
            date={<time dateTime={post.ymd}>{post.ymd.slice(0, 4)}</time>}
          />
          <div className="[&_a]:relative [&_a]:z-10" dangerouslySetInnerHTML={{ __html: post.excerptHtml }} />
        </article>
      ))}
    </Page>
  )
}
