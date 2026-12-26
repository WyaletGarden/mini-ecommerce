import { describe, expect, it } from 'vitest'
import { checkoutSchema } from '@/schemas/checkout.schema'

const shipping = {
  fullName: 'Ánh',
  email: 'shopper@example.com',
  phone: '+84 (0) 123-456.789',
  address: '北区 12, Hà Nội',
}

describe('shipping information', () => {
  it('trims all fields and preserves Unicode, single names and international formatting', () => {
    const padded = Object.fromEntries(
      Object.entries(shipping).map(([key, value]) => [key, '  ' + value + '\t']),
    )
    expect(checkoutSchema.parse(padded)).toEqual(shipping)
    expect(checkoutSchema.safeParse({ ...shipping, country: 'extra' }).success).toBe(false)
  })

  it.each(Object.keys(shipping))('requires a non-blank %s', (key) => {
    for (const value of [undefined, '', ' \n\t ']) {
      expect(checkoutSchema.safeParse({ ...shipping, [key]: value }).success).toBe(false)
    }
  })

  it.each(['missing-domain@', 'user', 'a b@example.com'])('rejects malformed email %s', (email) => {
    expect(checkoutSchema.safeParse({ ...shipping, email }).success).toBe(false)
  })

  it.each(['1234567', '+123456789012345', '(123) 456 7890'])('allows %s', (phone) => {
    expect(checkoutSchema.safeParse({ ...shipping, phone }).success).toBe(true)
  })

  it.each(['123456', '1234567890123456', '123+456789', '1234567 ext 3', '---...()'])(
    'rejects %s',
    (phone) => {
      expect(checkoutSchema.safeParse({ ...shipping, phone }).success).toBe(false)
    },
  )
})
