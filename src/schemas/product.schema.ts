import { z } from 'zod'

const httpUrlSchema = z.url({
  protocol: /^https?$/,
})

export const productReviewSchema = z.object({
  rating: z.number().min(0).max(5),
  comment: z.string(),
  date: z.iso.datetime({ offset: true }),
  reviewerName: z.string().trim().min(1),
  reviewerEmail: z.email().optional(),
})

export const productSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(1),
  description: z.string(),
  category: z.string().trim().min(1),
  price: z.number().finite().nonnegative(),
  rating: z.number().min(0).max(5),
  stock: z.number().int().nonnegative(),
  thumbnail: httpUrlSchema,
  images: z.array(httpUrlSchema),

  discountPercentage: z.number().min(0).max(100).optional(),
  brand: z.string().optional(),
  tags: z.array(z.string()).optional(),
  reviews: z.array(productReviewSchema).optional(),
  availabilityStatus: z.string().optional(),
  sku: z.string().optional(),
  warrantyInformation: z.string().optional(),
  shippingInformation: z.string().optional(),
  returnPolicy: z.string().optional(),
})

export const productsResponseSchema = z.object({
  products: z.array(productSchema),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative(),
})
