import { z } from 'zod'

export const categorySchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  url: z.url({
    protocol: /^https?$/,
  }),
})

export const categoriesResponseSchema = z.array(categorySchema).refine(
  (categories) => {
    const slugs = categories.map((category) => category.slug)

    return new Set(slugs).size === slugs.length
  },
  {
    message: 'Category slugs must be unique.',
  },
)
