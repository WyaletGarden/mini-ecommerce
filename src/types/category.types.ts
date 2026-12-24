import type { z } from 'zod'

import type { categorySchema, categoriesResponseSchema } from '@/schemas/category.schema'

export type Category = z.infer<typeof categorySchema>

export type CategoriesResponse = z.infer<typeof categoriesResponseSchema>
