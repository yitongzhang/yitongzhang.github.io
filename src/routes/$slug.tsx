import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { MailingList } from '../components/MailingList'
import { getPost } from '../lib/content'
import { seo } from '../lib/seo'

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
    <Page byline={post}>
      <div className="modalBackground" />
      <div className="post-title-box">
        <h1>{post.title}</h1>
      </div>
      <div className="spacer16" />
      <div className="post" dangerouslySetInnerHTML={{ __html: post.html }} />
      <script src="/assets/js/modal.js" />
      <MailingList />
    </Page>
  )
}
