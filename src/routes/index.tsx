import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { MailingList } from '../components/MailingList'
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
        <article key={post.permalink}>
          <h2>
            <a href={post.permalink}>{post.title}</a>
          </h2>
          <time className="text-caption text-muted" dateTime={post.ymd}>{monthYear(post.ymd)}</time>
          <div dangerouslySetInnerHTML={{ __html: post.excerptHtml }} />
        </article>
      ))}
      <MailingList />
    </Page>
  )
}
