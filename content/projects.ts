import type { Entry, Verification } from './types'

export type ArtifactVariant = 'sense' | 'glow' | 'prism' | 'selene'

export type Project = Entry & {
  codename: string
  role: string
  artifact: ArtifactVariant
  tags: string[]
  links: { label: string; url: string; note?: string }[]
  stack?: { name: string; role: string }[]
  metrics?: { label: string; value: string; verification: Verification; note: string }[]
  screenshots?: { src: string; alt: string; caption: string }[]
  /** Case-study sections, rendered in order. Paragraph strings or bullet lists. */
  sections: { heading: string; body: string | string[] }[]
}

export const projects: Project[] = [
  {
    slug: 'subtlesense',
    title: 'SubtleSense',
    codename: 'CASE FILE / SS-01',
    description:
      'An AI-powered emotion analysis platform that tries to surface the feelings people do not express out loud: a sixty-second reading of spoken, felt and unsaid emotion, with journaling, moodboards and emotion timelines.',
    date: '2025 — present',
    category: 'Product',
    role: 'Founder · solo designer and developer',
    status: 'live',
    artifact: 'sense',
    image: '/projects/subtlesense/home.png',
    url: 'https://subtlesense.lovable.app',
    sourceUrl: 'https://github.com/jiwoo7/subtlesense',
    tags: ['Emotion AI', 'Multimodal AI', 'React', 'TypeScript', 'Supabase'],
    links: [
      { label: 'Live app', url: 'https://subtlesense.lovable.app' },
      { label: 'GitHub', url: 'https://github.com/jiwoo7/subtlesense' },
      { label: 'Devpost', url: 'https://devpost.com/software/subtlesense' },
      { label: 'Methodology', url: 'https://subtlesense.lovable.app/methodology' },
      { label: 'Uneed listing', url: 'https://www.uneed.best/tool/subtlesense' },
      { label: 'LaunchKiwi listing', url: 'https://launchkiwi.com/p/subtlesense' },
    ],
    stack: [
      { name: 'React + TypeScript', role: 'Frontend (TypeScript is the repository’s primary language)' },
      { name: 'Vite', role: 'Build tool' },
      { name: 'Tailwind CSS + shadcn/ui', role: 'Styling and UI components' },
      { name: 'Supabase', role: 'Backend, auth and session data' },
      { name: 'Gemini', role: 'Multimodal analysis of face, micro-expression and voice tone (per Devpost)' },
      { name: 'Lovable', role: 'AI app builder used to reach the first working prototype' },
      { name: 'Median.co', role: 'Wraps the web app as an Android app' },
      { name: 'PWA', role: 'Installable on mobile from the browser' },
    ],
    metrics: [
      {
        label: 'Visitors',
        value: '700+',
        verification: 'self-reported',
        note: 'Reported in the README and on the live site as “700+ organic visitors in 90 days, with $0 marketing spend.” The Devpost story, written earlier, reports 670+ visitors.',
      },
      {
        label: 'Average session',
        value: '6m 37s',
        verification: 'self-reported',
        note: 'README figure from beta testing. Devpost reports “an average session time of 6 minutes.”',
      },
      {
        label: 'Conversion',
        value: '22%',
        verification: 'self-reported',
        note: 'README figure from beta testing. The definition of conversion is not stated.',
      },
      {
        label: 'Model confidence',
        value: '84% avg',
        verification: 'self-reported',
        note: 'From the README: “In early testing across 48 sessions, the model averaged 84% confidence in emotion detection.” This is the model’s own confidence, not accuracy against verified ground truth, and it is not clinically validated.',
      },
      {
        label: 'Uneed',
        value: '#3 Product of the Day',
        verification: 'verified',
        note: 'Shown on the Uneed listing, launched there on Aug 19, 2026.',
      },
    ],
    screenshots: [
      { src: '/projects/subtlesense/home.png', alt: 'SubtleSense landing page', caption: 'Landing page: “For the ones who over-explain and under-feel.”' },
      { src: '/projects/subtlesense/method.png', alt: 'SubtleSense validation and statistics section', caption: 'Validation section with launch listings and headline figures.' },
      { src: '/projects/subtlesense/methodology.png', alt: 'SubtleSense methodology page', caption: 'Methodology page: “How we read, honestly stated.”' },
    ],
    sections: [
      {
        heading: 'Introduction',
        body: 'SubtleSense is an independent product conceived, designed and built by Naiyya as a solo project. A visitor records a short capture and receives a reading in three registers: Spoken (what the face and voice openly present), Felt (the undercurrent in micro-signals) and Unsaid (what the composition holds back).',
      },
      {
        heading: 'The problem',
        body: 'Most emotion-detection tools label what people show. People routinely mask what they actually feel because of fear of judgment, in classrooms, interviews and meetings. SubtleSense explores whether software can gently reflect those masked states back to the person, without turning the reading into a verdict.',
      },
      {
        heading: 'Inspiration',
        body: 'During 11th grade Naiyya noticed students smiling through anxiety and staying silent when frustrated, and recognised the same pattern in herself. Researching a school project, she found Rosalind Picard’s work on affective computing, which became the starting point for the product.',
      },
      {
        heading: 'Product vision',
        body: 'A private, judgment-free mirror for emotional self-observation. In the product’s own words: “most useful when treated as a mirror, least useful when treated as a judge.”',
      },
      {
        heading: 'Features',
        body: [
          'Emotion analysis: a sixty-second reading across the Spoken, Felt and Unsaid registers, available without signing in.',
          'Journaling: a private journal for self-reflection (signed-in users).',
          'Moodboards: a personalised moodboard built from readings.',
          'Emotion timelines: graphs of readings over time, plus weekly emotional reports.',
          'Personalised insights: advice and patterns drawn from a user’s readings.',
          'Multimodal AI experiments: combining facial landmarks, micro-expressions and voice tone in one analysis.',
          'Quiet tools: breathing and colour games, mood playlists and a writing library.',
        ],
      },
      {
        heading: 'Technical architecture',
        body: [
          'The README describes the pipeline as: webcam input → frame capture → facial landmark detection → micro-expression classification → hidden-emotion inference → user dashboard (timeline and moodboard).',
          'The Devpost story describes the current implementation: the core uses Gemini for multimodal analysis of facial landmarks, micro-expressions and voice tone, inside a React and Supabase web app first built with Lovable.',
          'The web app is installable as a PWA and was converted into an Android app with Median.co.',
        ],
      },
      {
        heading: 'Development process',
        body: 'Naiyya started with Lovable to turn the idea into a working web prototype quickly, designed the interface herself, then kept iterating on real user feedback. Development ran alongside 12th-grade board exams and SAT preparation.',
      },
      {
        heading: 'Challenges',
        body: [
          'The hardest technical bug was a recurring “Failed to Detect” error: the analysis API sometimes returned HTML instead of valid JSON, which broke parsing.',
          'Early sign-up rates were low, and balancing the project with exams and family expectations was hard. In the Devpost story she writes that there were days she wanted to quit.',
        ],
      },
      {
        heading: 'Iterations',
        body: [
          'A first Uneed launch drew 7 upvotes and was removed. Naiyya went back to user feedback, improved the product and relaunched on Aug 19, 2026, reaching #3 Product of the Day.',
          'An Aug 31, 2026 update fixed bugs, upgraded the UI design and refined features.',
          'The web app was later wrapped as an Android app. The sources give different public launch dates, so none is listed here.',
        ],
      },
      {
        heading: 'Privacy',
        body: 'According to the methodology page, captures are processed for the length of one session, nothing is stored to an account unless the user signs in and explicitly saves a reading, and media never leaves the pipeline needed to produce the analysis. The page notes that it describes current practice, not a certification.',
      },
      {
        heading: 'Limits and honesty',
        body: 'SubtleSense is not a medical device and its emotion inference is experimental and not clinically validated. Its own methodology page lists the weak spots: poor lighting, background noise, posing, very short captures, neurodivergent expression, cultural variation in affect and medication effects. The confidence number is the model’s certainty about what it observed, never a claim about what the person feels.',
      },
      {
        heading: 'User feedback',
        body: [
          '“My clients rehearse composure. Subtle Sense catches the pause I keep asking them about.” — early guest, somatic therapist (from the SubtleSense site)',
          '“Feels less like an app and more like a small ritual. Which is exactly what I wanted.” — early guest, writer (from the SubtleSense site)',
        ],
      },
      {
        heading: 'Demonstration and source',
        body: 'Try the live app at subtlesense.lovable.app. The README links a demo video on Streamable that currently returns “not found”, so it is not embedded here. The source is on GitHub under an all-rights-reserved licence.',
      },
    ],
  },
  {
    slug: 'glowguide',
    title: 'GlowGuide',
    codename: 'CASE FILE / GG-02',
    description: 'An AI/ML project developed through Kode With Klossy.',
    category: 'AI/ML',
    role: 'Kode With Klossy scholar',
    status: 'pending',
    artifact: 'glow',
    sourceUrl: 'https://www.kodewithklossy.com/about',
    tags: ['AI/ML', 'Kode With Klossy'],
    links: [{ label: 'About Kode With Klossy', url: 'https://www.kodewithklossy.com/about' }],
    sections: [
      {
        heading: 'Overview',
        body: 'GlowGuide was built in the AI/ML programme of Kode With Klossy, a nonprofit that teaches young women and gender-expansive youth to code.',
      },
      {
        heading: 'Documentation',
        body: 'No public repository, demo, screenshots or presentation for GlowGuide could be found, so its functionality is not described here yet. Add them to content/projects.ts when available.',
      },
    ],
  },
  {
    slug: 'naiyya-os',
    title: 'NAIYYA.OS',
    codename: 'CASE FILE / NO-03',
    description:
      'This website: a personal portfolio imagined as an operating system you enter, with a cinematic Prism Realm opening and a 3D world behind every page.',
    date: '2026 — present',
    category: 'Creative coding',
    role: 'Designer and developer',
    status: 'in-progress',
    artifact: 'prism',
    url: 'https://github.com/jiwoo7/naiyya-os',
    sourceUrl: 'https://github.com/jiwoo7/naiyya-os',
    tags: ['Three.js', 'WebGL', 'Next.js', 'Creative coding'],
    links: [{ label: 'GitHub', url: 'https://github.com/jiwoo7/naiyya-os' }],
    stack: [
      { name: 'Next.js + React + TypeScript', role: 'Pages, routing and static generation' },
      { name: 'Three.js', role: 'Opening sequence and the 3D world behind each page' },
      { name: 'Tailwind CSS', role: 'Styling' },
    ],
    sections: [
      {
        heading: 'Premise',
        body: 'From the repository README: “Most portfolios ask you to scroll through a list. NAIYYA.OS invites you to enter.” The experience itself is part of the work.',
      },
      {
        heading: 'What is built',
        body: [
          'A skippable cinematic opening: a cubic stone falls into a prism dimension, luminous eyes notice the visitor and the cube flies into the camera.',
          'A 3D realm with one landmark per page, including a Prison Realm cube, a rotating 4D tesseract, a Lorenz attractor and a Hollow Purple collision, with bloom lighting and a camera that flies between them.',
          'A working terminal (press ~), live scene telemetry, keyboard navigation and reduced-motion support.',
        ],
      },
      { heading: 'Status', body: 'In active development.' },
    ],
  },
]

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)
