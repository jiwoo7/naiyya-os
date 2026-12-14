import { z } from 'zod'
import {
  defaultSchema,
  defineCollection,
  defineConfig,
  fields,
} from 'v0-cms/config'

export default defineConfig({
  collections: {
    projects: defineCollection({
      label: 'Projects',
      sortBy: 'order',
      sortOrder: 'asc',
      schema: defaultSchema.extend({
        order: z.number().default(0),
        codename: z.string(),
        role: z.string(),
        year: z.string(),
        artifact: z.enum(['sense', 'glow', 'prism']).default('prism'),
        problem: fields.textarea(),
        approach: fields.textarea(),
        outcome: fields.textarea(),
        link: fields.url().optional(),
      }),
    }),
    writings: defineCollection({
      label: 'Archive',
      schema: defaultSchema.extend({
        kind: z.enum(['Essay', 'Article', 'Note', 'Idea']).default('Essay'),
        readingTime: z.number().default(5),
      }),
    }),
    publications: defineCollection({
      label: 'Publications',
      body: false,
      sortBy: 'year',
      sortOrder: 'desc',
      schema: z.object({
        title: z.string().min(1),
        venue: z.string(),
        year: z.string(),
        area: z.enum([
          'Affective computing',
          'Cross-cultural AI bias',
          'Privacy-first AI',
        ]),
        abstract: fields.textarea(),
        link: fields.url().optional(),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
    milestones: defineCollection({
      label: 'Milestones',
      body: false,
      sortBy: 'order',
      sortOrder: 'asc',
      schema: z.object({
        title: z.string().min(1),
        kind: z.enum(['Leadership', 'Experience', 'Achievement']),
        period: z.string(),
        detail: fields.textarea(),
        order: z.number().default(0),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
  },
})
