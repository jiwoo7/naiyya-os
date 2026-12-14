// Every top-level page is a "chamber" with its own landmark in the 3D realm.
// The index here is the landmark index in components/os/realm-backdrop.tsx.
export const CHAMBERS = [
  { id: 'home', href: '/', label: 'HOME', note: 'The threshold' },
  { id: 'about', href: '/about', label: 'ABOUT', note: 'The person behind the process' },
  { id: 'projects', href: '/projects', label: 'PROJECTS', note: 'Case files in crystal' },
  { id: 'research', href: '/research', label: 'RESEARCH', note: 'Instruments of inquiry' },
  { id: 'writing', href: '/writing', label: 'WRITING', note: 'The written record' },
  { id: 'achievements', href: '/achievements', label: 'ACHIEVEMENTS', note: 'The timeline' },
  { id: 'experience', href: '/experience', label: 'EXPERIENCE', note: 'Leadership and work' },
  { id: 'skills', href: '/skills', label: 'SKILLS', note: 'Techniques, with receipts' },
  { id: 'pantheon', href: '/pantheon', label: 'AURA PANTHEON', note: 'What comes next' },
  { id: 'contact', href: '/contact', label: 'CONTACT', note: 'Open a channel' },
] as const

export type ChamberId = (typeof CHAMBERS)[number]['id']

export function chamberIndex(pathname: string) {
  const seg = pathname.split('/')[1] ?? ''
  const i = CHAMBERS.findIndex((c) => c.href === `/${seg}`)
  return i < 0 ? 0 : i
}
