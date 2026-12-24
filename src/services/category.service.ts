import { categoriesResponseSchema } from '@/schemas/category.schema'

import { apiClient } from '@/services/api/axios-instance'
import { validateResponse } from '@/services/api/response-validation'

import type { Category } from '@/types/category.types'

export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
  const { data } = await apiClient.get<unknown>('/products/categories', { signal })

  return validateResponse(categoriesResponseSchema, data, 'categories')
}
