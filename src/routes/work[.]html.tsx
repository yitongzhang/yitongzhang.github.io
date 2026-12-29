import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { getWork } from '../lib/content'
import { seo } from '../lib/seo'
import { monthYear } from '../lib/site'

export const Route = createFileRoute('/work.html')({
  loader: () => getWork(),
  head: () => seo({ title: 'Work', path: '/work.html' }),
  component: Work,
})

function Work() {
  const items = Route.useLoaderData()
  return (
    <Page current="/work.html">
      <h1>Work</h1>
      {items.map((item) => (
        <section key={item.name}>
          <h2>{item.name}</h2>
          <p>
            {monthYear(String(item.startDate))} to {item.endDate === 'Now' ? 'Today' : monthYear(String(item.endDate))}
          </p>
          <p>{item.description}</p>
          <img src={item.images[0]} alt="" />
        </section>
      ))}
    </Page>
  )
}
