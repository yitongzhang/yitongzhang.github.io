import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { MailingList } from '../components/MailingList'
import { getPost } from '../lib/content'
import { seo } from '../lib/seo'
import { dayMonthYear } from '../lib/site'

// Posts live at /post-name. Their old /YYYY/MM/DD/slug.html URLs redirect here (src/server.ts).
export const Route = createFileRoute('/$slug')({
  loader: ({ params }) => getPost({ data: `/${params.slug}` }),
  head: ({ loaderData }) =>
    loaderData ? seo({ title: loaderData.smartTitle, path: loaderData.permalink, description: loaderData.excerptText, post: loaderData }) : {},
  component: Post,
})

function Post() {
  const post = Route.useLoaderData()
  return (
    <Page>
      <article>
        <h1>{post.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: post.html }} />
        {post.author && (
          <p className="text-caption text-muted">
            This post was written by {post.author} on <time dateTime={post.ymd}>{dayMonthYear(post.ymd)}</time> in {post.location}.
          </p>
        )}
      </article>
      <MailingList />
    </Page>
  )
}
