export type ArtifactVariant = 'sense' | 'glow' | 'prism' | 'selene'

export type Project = {
  slug: string
  title: string
  codename: string
  description: string
  role: string
  year: string
  artifact: ArtifactVariant
  problem: string
  approach: string
  outcome: string
  tags: string[]
  link?: string
}

export type Writing = {
  slug: string
  title: string
  description: string
  date?: string
  kind: string
  readingTime: number
  tags: string[]
  html: string
}

export type Publication = {
  slug: string
  title: string
  venue: string
  year: string
  area: string
  abstract: string
  link?: string
}

export type Milestone = {
  slug: string
  title: string
  kind: 'Leadership' | 'Experience' | 'Achievement'
  period: string
  detail: string
}

export type OSData = {
  projects: Project[]
  writings: Writing[]
  publications: Publication[]
  milestones: Milestone[]
}

export const CHAMBERS = [
  { id: 'home', label: 'HOME', note: 'The threshold' },
  { id: 'projects', label: 'PROJECTS', note: 'Case files in crystal' },
  { id: 'research', label: 'RESEARCH', note: 'Instruments of inquiry' },
  { id: 'archive', label: 'ARCHIVE', note: 'The written record' },
  { id: 'identity', label: 'IDENTITY', note: 'The person behind the process' },
  { id: 'pantheon', label: 'AURA PANTHEON', note: 'What comes next' },
] as const

export type ChamberId = (typeof CHAMBERS)[number]['id']
