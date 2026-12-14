// Every skill names where it was used, so each one is backed by real work.
export const skills: { category: string; items: { name: string; evidence: string; href?: string }[] }[] = [
  {
    category: 'Programming',
    items: [
      { name: 'Python', evidence: 'Research pipeline with DeepFace and OpenCV', href: '/research/negative-affect-skew' },
      { name: 'TypeScript', evidence: 'Primary language of the SubtleSense repository', href: 'https://github.com/jiwoo7/subtlesense' },
      { name: 'JavaScript', evidence: 'SubtleSense and NAIYYA.OS front ends', href: '/projects/subtlesense' },
    ],
  },
  {
    category: 'Development',
    items: [
      { name: 'React', evidence: 'SubtleSense front end', href: '/projects/subtlesense' },
      { name: 'Vite', evidence: 'SubtleSense build tool', href: '/projects/subtlesense' },
      { name: 'Tailwind CSS', evidence: 'SubtleSense and NAIYYA.OS styling', href: '/projects/subtlesense' },
      { name: 'Supabase', evidence: 'SubtleSense backend and sessions', href: '/projects/subtlesense' },
      { name: 'Full-stack development', evidence: 'Built and shipped SubtleSense solo, web to Android', href: '/projects/subtlesense' },
      { name: 'Three.js', evidence: 'The 3D world of this site', href: '/projects/naiyya-os' },
    ],
  },
  {
    category: 'AI & research',
    items: [
      { name: 'Artificial intelligence', evidence: 'Multimodal emotion analysis in SubtleSense', href: '/projects/subtlesense' },
      { name: 'Machine learning', evidence: 'Kode With Klossy AI/ML track; CNN audit', href: '/projects/glowguide' },
      { name: 'Affective computing', evidence: 'Research focus and SubtleSense', href: '/research' },
      { name: 'Computer vision', evidence: 'VGG-Face via DeepFace; OpenCV degradation pipeline', href: '/research/negative-affect-skew' },
      { name: 'Human-computer interaction', evidence: 'SubtleSense’s three-register reading design', href: '/projects/subtlesense' },
      { name: 'Research methodology', evidence: 'Controlled cohort audit, N = 400', href: '/research/negative-affect-skew' },
    ],
  },
  {
    category: 'Other',
    items: [
      { name: 'Product development', evidence: 'Idea to launch, relaunch and iteration', href: '/projects/subtlesense' },
      { name: 'Entrepreneurship', evidence: 'Founder of SubtleSense', href: '/experience' },
      { name: 'Technical writing', evidence: '10 essays on Substack, one paper', href: '/writing' },
      { name: 'Creative coding', evidence: 'NAIYYA.OS', href: '/projects/naiyya-os' },
    ],
  },
]
