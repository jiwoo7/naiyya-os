# Updating NAIYYA.OS

All site content lives in typed files in `content/`. Edit a file, save, and the pages update. You never need to touch page or 3D code to change what the site says.

| File | What it holds | Pages |
|---|---|---|
| `content/profile.ts` | Name, location, role, email, intro, quote, research areas, social links, CV path | Home, About, Contact |
| `content/projects.ts` | Project case studies: links, stack, metrics, screenshots, sections | /projects, /projects/[slug] |
| `content/research.ts` | Papers (abstract, method, results table), submitted manuscripts, research experience | /research, /research/[slug] |
| `content/writing.ts` | Substack essays and the book | /writing, /writing/[slug] |
| `content/achievements.ts` | Timeline entries | /achievements |
| `content/experience.ts` | Leadership and experience roles | /experience |
| `content/skills.ts` | Skills, each with the work that proves it | /skills |
| `content/pantheon.ts` | Aura Pantheon vision, vows, explorations, roadmap | /pantheon |

## Fields every entry shares

Defined in `content/types.ts`:

- `slug`: the URL segment, lowercase with dashes.
- `title`, `description`, `category`.
- `date`: `YYYY-MM-DD`, or a period such as `2025 — present`. Leave it out when unknown; the site shows "Date not provided".
- `image`: a path under `public/`, such as `/projects/subtlesense/home.png`.
- `url`: where a visitor goes to see the thing. `sourceUrl`: where the information came from.
- `status`: `live`, `published`, `completed`, `in-progress`, `submitted`, `proposed` or `pending`. Submitted work always shows "SUBMITTED · NOT PUBLISHED".

Achievements and project metrics also take `verification`: `verified` (needs a `sourceUrl` that confirms it), `self-reported` or `conflicting`.

## Common tasks

- **Add a Substack essay:** add an object to `posts` in `content/writing.ts` with the post's slug, title, subtitle as `description`, date and word count. The archive, search, filters, detail page and sitemap pick it up.
- **Add the book:** replace `export const book = null` in `content/writing.ts` with an entry (title, description, url, cover under `public/`).
- **Add a CV:** put the PDF in `public/` and set `cv: '/naiyya-thapa-cv.pdf'` in `content/profile.ts`. The Contact page shows a download link.
- **Verify an achievement:** add its `sourceUrl` and change `verification` to `'verified'`.
- **Add a project:** add an entry to `projects` in `content/projects.ts`. Screenshots go in `public/projects/<slug>/`.

## Before deploying

1. Set `NEXT_PUBLIC_SITE_URL` to the live domain (for example `https://naiyya.dev`) so the sitemap, robots.txt and Open Graph tags use it.
2. Run `node scripts/check-links.mjs` and read `docs/LINK-VALIDATION.md`.
3. Run `pnpm build`.

## Easter eggs

Press `~` for the terminal (`help` lists commands). Keys `1`–`0` jump between chambers. The Konami code (↑↑↓↓←→←→BA) or the `domain` command triggers Domain Expansion: Infinite Void. Staying on the home page for one minute, or typing `seal`, closes the Prison Realm.
