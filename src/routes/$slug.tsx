import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { getPost } from '../lib/content'
import { seo } from '../lib/seo'
import { longDate } from '../lib/site'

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
    <Page
      footnote={
        <>
          This post was written on <time dateTime={post.ymd}>{longDate(post.ymd)}</time>
          {post.location && ` in ${post.location}`}.
        </>
      }
    >
      <article>
        <h1>{post.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
    </Page>
  )
}
