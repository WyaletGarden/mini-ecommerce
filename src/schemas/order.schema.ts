import { z } from 'zod'
import { productSchema } from './product.schema'

const cents = z.int().nonnegative()
const lineSchema = z
  .strictObject({
    productId: productSchema.shape.id,
    title: productSchema.shape.title,
    thumbnail: productSchema.shape.thumbnail,
    quantity: z.int().positive(),
    unitCents: cents,
    lineCents: cents,
  })
  .refine((line) => line.unitCents * line.quantity === line.lineCents, 'Inconsistent line total.')

export const orderSchema = z
  .strictObject({
    id: z.uuid(),
    createdAt: z.iso.datetime(),
    status: z.literal('confirmed'),
    currency: z.literal('USD'),
    items: z.array(lineSchema).min(1),
    totalQuantity: z.int().positive(),
    subtotalCents: cents,
  })
  .refine(
    ({ items, totalQuantity, subtotalCents }) =>
      new Set(items.map((item) => item.productId)).size === items.length &&
      items.reduce((sum, item) => sum + item.quantity, 0) === totalQuantity &&
      items.reduce((sum, item) => sum + item.lineCents, 0) === subtotalCents,
    'Inconsistent order summary.',
  )

export type Order = z.infer<typeof orderSchema>
export type OrderSummaryData = Pick<Order, 'items' | 'totalQuantity' | 'subtotalCents'>
