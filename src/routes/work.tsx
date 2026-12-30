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

/** A project's name, linked and followed by a small arrow when the project has a link. */
function ProjectName({ project }: { project: Project }) {
  if (!project.link) return project.name
  return (
    <a href={project.link}>
      {project.name}{' '}
      {/* \uFE0E keeps phones from drawing the arrow as an emoji if the label font hasn't loaded. */}
      <span aria-hidden="true" className="text-label leading-none text-muted">{'↗\uFE0E'}</span>
    </a>
  )
}

/** Dates on the left, everything else on the right. */
function Row({ date, className = 'mt-10', children }: { date: string; className?: string; children: ReactNode }) {
  return (
    <div className={`${className} grid grid-cols-[115px_1fr] items-baseline sm:grid-cols-[130px_1fr]`}>
      <span className="text-label text-muted">{date}</span>
      <div>{children}</div>
    </div>
  )
}

function ProjectRow({ project, className }: { project: Project; className?: string }) {
  return (
    <Row date={years([project])} className={className}>
      <h3 className="mt-0">
        <ProjectName project={project} />
      </h3>
      <p className="mb-0">{project.description}</p>
    </Row>
  )
}

/** The job, then its projects, closer together than two jobs are. */
function ExperienceRows({ item }: { item: Experience }) {
  const projects = item.projects ?? []
  return (
    <section>
      <Row date={years([item, ...projects])}>
        <h2 className="mt-0">{item.company ? `${item.job} at ${item.company}` : item.job}</h2>
        {item.description && <p className="mb-0">{item.description}</p>}
      </Row>
      {projects.map((project) => (
        <ProjectRow key={project.name} project={project} className="mt-7" />
      ))}
    </section>
  )
}

function Work() {
  const { experience, projects } = Route.useLoaderData()
  return (
    <Page current="/work">
      <h1>Work</h1>
      {experience.map((item) => (
        <ExperienceRows key={item.company ?? item.job} item={item} />
      ))}
      <h2 className="mt-12 mb-6">Projects</h2>
      {projects.map((project) => (
        <ProjectRow key={project.name} project={project} />
      ))}
    </Page>
  )
}
