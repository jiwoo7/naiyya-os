export const profile = {
  name: 'Naiyya Thapa',
  handle: 'jiwoo7',
  location: 'Shimla, Himachal Pradesh, India',
  role: 'High school student, independent developer, researcher and aspiring entrepreneur',
  email: 'naiyyathapa@gmail.com',
  tagline: 'A MIND IN PROGRESS.',
  intro: [
    'I am an independent builder and researcher interested in artificial intelligence, computer science, human-computer interaction and entrepreneurship.',
    'I enjoy building products, investigating complex questions and exploring how technology can better understand human experiences.',
    'My work combines software development, AI experimentation, independent research, product thinking and creative exploration.',
  ],
  // Quoted from the SubtleSense site, where it is attributed to Naiyya.
  quote: {
    text: 'The most important emotions are often the ones we never say out loud.',
    source: 'https://subtlesense.lovable.app/',
  },
  // From the SubtleSense Devpost story, in Naiyya's own words.
  origin:
    'During 11th grade, I noticed how much emotional suppression was happening around me — students smiling through anxiety, staying silent when frustrated, and pretending everything was fine. I was doing the same. While researching for a school project, I discovered Rosalind Picard’s work on affective computing. That became the spark.',
  originSource: 'https://devpost.com/software/subtlesense',
  researchAreas: [
    'Affective computing',
    'Emotion AI',
    'Cross-cultural bias in AI',
    'Micro-expression recognition',
    'Human-computer interaction',
    'Privacy-preserving AI',
    'Edge intelligence',
  ],
  cv: null as string | null, // Set to a /public path such as '/naiyya-thapa-cv.pdf' once a CV is provided.
}

export const socials = [
  { label: 'GitHub', handle: 'jiwoo7', url: 'https://github.com/jiwoo7' },
  { label: 'LinkedIn', handle: 'naiyya-thapa', url: 'https://www.linkedin.com/in/naiyya-thapa/' },
  { label: 'Devpost', handle: 'jiwoo7', url: 'https://devpost.com/jiwoo7' },
  { label: 'Substack', handle: 'naiyyathapa', url: 'https://naiyyathapa.substack.com/' },
  { label: 'Email', handle: 'naiyyathapa@gmail.com', url: 'mailto:naiyyathapa@gmail.com' },
] as const
