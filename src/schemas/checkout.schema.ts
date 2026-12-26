import { z } from 'zod'

export const checkoutSchema = z.strictObject({
  fullName: z.string().trim().min(1, 'Enter your full name.'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email.')
    .pipe(z.email('Enter a valid email address.')),
  phone: z
    .string()
    .trim()
    .min(1, 'Enter your phone number.')
    .refine(
      (value) => /^\+?[0-9(). -]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, '')),
      'Use 7 to 15 digits and an optional leading +. Spaces, parentheses, dots and hyphens are allowed.',
    ),
  address: z.string().trim().min(1, 'Enter your shipping address.'),
})

export type ShippingInfo = z.infer<typeof checkoutSchema>
