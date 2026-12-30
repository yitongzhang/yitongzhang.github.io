import { parse } from 'yaml'
import navigationYml from '../../_data/navigation.yml?raw'
import workYml from '../../_data/work.yml?raw'

export type NavItem = { name: string; link: string }
export type Project = {
  company?: string
  link?: string
  name: string
  description: string
  startDate: string
  endDate: string // a date, or "Now"
  images: string[]
}
export type Experience = { job: string; company?: string; projects?: Project[] } & Partial<Omit<Project, 'name'>>
export type Work = { experience: Experience[]; projects: Project[] }

export const navigation: NavItem[] = parse(navigationYml)
export const work: Work = parse(workYml)
