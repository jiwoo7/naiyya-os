// Shared shape for every content entry. Edit the files in /content to update the site.
// See CONTENT.md for how each field is used.

export type Status =
  | 'live' // shipped and publicly usable
  | 'published' // publicly published work
  | 'in-progress' // actively being built or written
  | 'submitted' // submitted for review, not published
  | 'proposed' // idea or plan, not started
  | 'pending' // details not yet available or verified
  | 'completed'

// How a claim can be checked. `verified` entries carry a sourceUrl that confirms them.
export type Verification = 'verified' | 'self-reported' | 'conflicting'

export type Entry = {
  slug: string
  title: string
  description: string
  /** ISO date (YYYY-MM-DD) or a period such as "2025 — present". Omit when unknown. */
  date?: string
  category: string
  /** Path under /public, such as /projects/subtlesense/home.png */
  image?: string
  /** Where a visitor goes to see the thing itself. */
  url?: string
  /** Where the information on this site was taken from. */
  sourceUrl?: string
  status: Status
}
