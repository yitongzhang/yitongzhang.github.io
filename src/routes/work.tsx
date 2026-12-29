import { createFileRoute } from '@tanstack/react-router'
import { Page } from '../components/Page'
import { TitleRow } from '../components/TitleRow'
import { getWork } from '../lib/content'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/work')({
  loader: () => getWork(),
  head: () => seo({ title: 'Work', path: '/work' }),
  component: Work,
})

/** "2019 to 2022", "2022 to Today", or just "2021" when it started and ended the same year. */
function years(start: string, end: string) {
  const from = start.slice(0, 4)
  const to = end === 'Now' ? 'Today' : end.slice(0, 4)
  return from === to ? from : `${from} to ${to}`
}

function Work() {
  const items = Route.useLoaderData()
  return (
    <Page current="/work">
      <h1>Work</h1>
      {items.map((item) => (
        <section key={item.name}>
          <TitleRow title={item.name} date={years(String(item.startDate), String(item.endDate))} />
          <p>{item.description}</p>
          <img {...item.image} alt="" />
        </section>
      ))}
    </Page>
  )
}
