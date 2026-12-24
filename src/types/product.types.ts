import type { z } from 'zod'

import type {
  productReviewSchema,
  productSchema,
  productsResponseSchema,
} from '@/schemas/product.schema'

import type { PaginationParams, SortOrder } from '@/types/api.types'

export type ProductReview = z.infer<typeof productReviewSchema>

export type Product = z.infer<typeof productSchema>

export type ProductsResponse = z.infer<typeof productsResponseSchema>

export interface ProductQueryParams extends PaginationParams {
  q?: string
  sortBy?: 'price'
  order?: SortOrder
}
