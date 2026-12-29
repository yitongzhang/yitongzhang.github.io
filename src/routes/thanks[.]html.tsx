import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { seo } from '../lib/seo'

// Where Mailchimp sends new subscribers after confirming.
export const Route = createFileRoute('/thanks.html')({
  head: () => seo({ title: 'Thanks', path: '/thanks.html' }),
  component: () => (
    <Page current="/thanks.html">
      <h1>You're subscribed!</h1>
      <p>New blog posts will be delivered to your inbox.</p>
      <img src="https://i.giphy.com/media/6tHy8UAbv3zgs/giphy.webp" alt="" />
    </Page>
  ),
})
