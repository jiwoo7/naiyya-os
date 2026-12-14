import type { Entry } from './types'

export type Article = Entry & {
  /** Word count reported by the Substack API; reading time is estimated from it at 230 words per minute. */
  words: number
  featured?: boolean
}

const S = 'https://naiyyathapa.substack.com/p/'

// Retrieved from https://naiyyathapa.substack.com/api/v1/archive on 2026-12-14 (10 posts, all public).
// Categories are assigned on this site; Substack does not tag these posts.
const posts: Omit<Article, 'url' | 'sourceUrl'>[] = [
  {
    slug: 'what-if-we-are-living-in-a-simulation',
    title: 'What If We Are Living in a Simulation, and There Is No Way to Know?',
    description: 'If everything we perceive, remember, and experience could be artificially constructed, what makes our reality any less real?',
    date: '2026-12-14',
    category: 'Philosophy',
    words: 801,
    status: 'published',
  },
  {
    slug: 'how-to-name-your-feelings-when-fine',
    title: "How to name your feelings when 'fine' is the only word available",
    description:
      "Emotional granularity — the ability to distinguish 'disappointed' from 'resentful' from 'ashamed' — predicts how well people regulate. It is a vocabulary problem before it is a feelings problem.",
    date: '2026-09-20',
    category: 'Emotion & self',
    words: 306,
    status: 'published',
  },
  {
    slug: 'become-a-polymath-or-stay-replaceable',
    title: 'Become a Polymath or Stay Replaceable',
    description: 'How to master multiple high-value skills while the rest of the world is trained into narrow, fragile specialists',
    date: '2026-09-20',
    category: 'Learning',
    words: 646,
    status: 'published',
    featured: true,
  },
  {
    slug: 'finding-myself-again',
    title: 'Finding Myself Again',
    description: 'How I stopped pretending and learned to love the real me.',
    date: '2026-09-19',
    category: 'Personal',
    words: 246,
    status: 'published',
  },
  {
    slug: 'the-computational-fallacy-of-affective',
    title: 'The Computational Fallacy of Affective Computing',
    description:
      'Why Reward Prediction Error (RPE), biological degeneracy, and predictive coding expose the limits of commercial emotion tracking.',
    date: '2026-09-08',
    category: 'Emotion AI',
    words: 773,
    status: 'published',
    featured: true,
  },
  {
    slug: 'the-dopamine-lie-why-neuroscience',
    title: 'The Dopamine Lie: Why Neuroscience Cannot Truly Decode What You Feel',
    description:
      'How wellness gurus and tech algorithms reduce our complex human emotions into mechanical noise—and why true feelings defy tracking.',
    date: '2026-09-08',
    category: 'Neuroscience',
    words: 658,
    status: 'published',
  },
  {
    slug: 'the-dopamine-dashboard-how-emotion',
    title: 'The Dopamine Dashboard: How Emotion AI Maps (and Hacks) Human Drive',
    description: 'Moving past generic willpower to manage your energy using biometric data.',
    date: '2026-09-02',
    category: 'Emotion AI',
    words: 1011,
    status: 'published',
  },
  {
    slug: 'how-to-become-that-girl-without-becoming',
    title: 'How to Become That Girl Without Becoming Someone Else',
    description: 'You don’t need a new life. You need a life that feels like yours.',
    date: '2026-08-29',
    category: 'Personal',
    words: 844,
    status: 'published',
  },
  {
    slug: 'can-you-biohack-your-motivation-what',
    title: 'Can you biohack your motivation? What Emotion AI reveals about dopamine.',
    description: 'Moving past generic advice and using biometric science to crush procrastination.',
    date: '2026-08-28',
    category: 'Emotion AI',
    words: 412,
    status: 'published',
  },
  {
    slug: 'your-smartwatch-is-about-to-start',
    title: 'Your smartwatch is about to start reading your mind.',
    description: 'The sci-fi reality of biotech merging with Emotion AI in our daily lives.',
    date: '2026-08-26',
    category: 'Emotion AI',
    words: 347,
    status: 'published',
  },
]

export const articles: Article[] = posts.map((a) => ({ ...a, url: S + a.slug, sourceUrl: S + a.slug }))

export const readingTime = (words: number) => Math.max(1, Math.ceil(words / 230))

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug)

export const substack = {
  home: 'https://naiyyathapa.substack.com/',
  archive: 'https://naiyyathapa.substack.com/archive',
}

// The brief mentions a published book, but its title, cover and publication details
// could not be found in any public source. Fill this in once they are available.
export const book: (Entry & { cover?: string; publisher?: string }) | null = null
