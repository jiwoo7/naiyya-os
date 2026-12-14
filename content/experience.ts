import type { Entry } from './types'

export type Role = Entry & {
  organisation: string
  responsibilities: string[]
  outcomes?: string[]
}

// Leadership roles are as provided by Naiyya. Fill in dates and outcomes in this file as they are confirmed.
export const experience: Role[] = [
  {
    slug: 'head-girl',
    title: 'Head Girl / School President',
    organisation: 'School',
    description: 'Elected head of the student body, leading student government and its initiatives.',
    category: 'Leadership',
    status: 'in-progress',
    responsibilities: [
      'Leads a student leadership body of approximately 100 student leaders.',
      'Coordinates the student council and represents students to the school.',
      'Oversees student initiatives across computing, science, sports, arts and other areas.',
    ],
  },
  {
    slug: 'code-aura',
    title: 'Founder, Code Aura club',
    organisation: 'School',
    description: 'Proposed and is developing Code Aura, a coding club for students.',
    category: 'Leadership',
    status: 'in-progress',
    responsibilities: ['Wrote the proposal for the club.', 'Is developing its structure and first activities.'],
  },
  {
    slug: 'subtlesense-founder',
    title: 'Founder',
    organisation: 'SubtleSense',
    description: 'Conceived, designed, built and launched an emotion-analysis product on her own.',
    date: '2025 — present',
    category: 'Entrepreneurship',
    status: 'live',
    url: '/projects/subtlesense',
    sourceUrl: 'https://devpost.com/software/subtlesense',
    responsibilities: [
      'Product design, interface design and full-stack development.',
      'Launches on Uneed, LaunchKiwi and Product Hunt, plus an Android build.',
      'Iteration from user feedback, including a relaunch after a failed first launch.',
    ],
    outcomes: ['#3 Product of the Day on Uneed (Aug 2026).', '700+ visitors reported in about 90 days with no marketing spend.'],
  },
  {
    slug: 'independent-researcher',
    title: 'Independent researcher',
    organisation: 'Self-directed',
    description: 'Researches bias and reliability in facial emotion recognition.',
    date: '2026',
    category: 'Research',
    status: 'in-progress',
    url: '/research',
    responsibilities: ['Designed and ran a controlled audit of a deep-learning emotion classifier.', 'Wrote and published the results.'],
    outcomes: ['Paper published on Zenodo with a DOI (June 2026).', 'Follow-up manuscript submitted to IEEE Access (status unverified).'],
  },
  {
    slug: 'kwk',
    title: 'Scholar, AI/ML track',
    organisation: 'Kode With Klossy',
    description: 'Learned AI/ML in Kode With Klossy’s free programme and built GlowGuide.',
    category: 'Experience',
    status: 'completed',
    url: '/projects/glowguide',
    responsibilities: ['Built GlowGuide, an AI/ML project, during the programme.'],
  },
  {
    slug: 'competitions',
    title: 'Academic competitions',
    organisation: 'Olympiads',
    description: 'Competes in academic olympiads.',
    category: 'Experience',
    status: 'completed',
    url: '/achievements',
    responsibilities: ['SOF Cyber Olympiad: international rank 239.', 'Represented her school in a mathematics olympiad.'],
  },
]
