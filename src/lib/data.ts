import { parse } from 'yaml'
import navigationYml from '../../_data/navigation.yml?raw'
import workYml from '../../_data/work.yml?raw'

export type NavItem = { name: string; link: string }
export type WorkItem = {
  name: string
  company?: string
  description: string
  startDate: string
  endDate: string
  images: string[]
}

export const navigation: NavItem[] = parse(navigationYml)
export const work: WorkItem[] = parse(workYml)
