import { createFileRoute } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Page } from '../components/Page'
import { getWork } from '../lib/content'
import type { Experience, Project } from '../lib/data'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/work')({
  loader: () => getWork(),
  head: () => seo({ title: 'Work', path: '/work' }),
  component: Work,
})

/** The years the items cover: "2019–2022", "2022–Now", or just "2021" when it all fits in one year. */
function years(items: Partial<Project>[]) {
  const from = items.flatMap((item) => item.startDate ?? []).sort()[0].slice(0, 4)
  const to = items.flatMap((item) => item.endDate ?? []).sort().at(-1)!.slice(0, 4) // "Now" sorts after any year
  return from === to ? from : `${from}–${to}`
}

/** Drawn, not typed: ↗ comes from a different font on each device and sits at a different height. 8px tall, centered on the title's 10px capitals. */
function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 8 8" className="inline size-2 align-[1px] text-muted" fill="none" stroke="currentColor">
      <path d="M0.5 7.5 7.5 0.5M1.5 0.5H7.5V6.5" />
    </svg>
  )
}

/** A project's name, linked and followed by a small arrow when the project has a link. */
function ProjectName({ project }: { project: Project }) {
  if (!project.link) return project.name
  return (
    <a href={project.link}>
      {project.name}{' '}
      <Arrow />
    </a>
  )
}

/** Dates on the left, everything else on the right. */
function Row({ date, children }: { date: string; children: ReactNode }) {
  return (
    <section className="mt-10 grid grid-cols-[115px_1fr] items-baseline sm:grid-cols-[130px_1fr]">
      <span className="text-label text-muted">{date}</span>
      <div>{children}</div>
    </section>
  )
}

function ExperienceRow({ item }: { item: Experience }) {
  const projects = item.projects ?? []
  return (
    <Row date={years([item, ...projects])}>
      <h2 className="mt-0">{item.company ? `${item.job} at ${item.company}` : item.job}</h2>
      {item.description && <p className="last:mb-0">{item.description}</p>}
      {projects.map((project) => (
        <section key={project.name} className="mt-7">
          <h3 className="mt-0 mb-1">
            <ProjectName project={project} /> <span className="ml-1 whitespace-nowrap text-label text-muted">{years([project])}</span>
          </h3>
          <p className="mb-0">{project.description}</p>
        </section>
      ))}
    </Row>
  )
}

function Work() {
  const { experience, projects } = Route.useLoaderData()
  return (
    <Page current="/work">
      <h1>Work</h1>
      {experience.map((item) => (
        <ExperienceRow key={item.company ?? item.job} item={item} />
      ))}
      <h2 className="mt-12 mb-6">Projects</h2>
      {projects.map((project) => (
        <Row key={project.name} date={years([project])}>
          <h3 className="mt-0">
            <ProjectName project={project} />
          </h3>
          <p className="mb-0">{project.description}</p>
        </Row>
      ))}
    </Page>
  )
}
