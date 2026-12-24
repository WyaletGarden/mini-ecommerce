import { describe, expect, it } from 'vitest'
import { z, ZodError } from 'zod'

import { ApiError } from '@/services/api/api-error'
import { validateResponse } from '@/services/api/response-validation'

const testSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
})

describe('validateResponse', () => {
  it('returns valid parsed data', () => {
    const data = {
      id: 1,
      name: 'Test Resource',
    }

    expect(validateResponse(testSchema, data, 'test')).toEqual(data)
  })

  it('returns schema output instead of raw input', () => {
    const data = {
      id: 1,
      name: 'Test Resource',
      extra: 'Unknown field',
    }

    const result = validateResponse(testSchema, data, 'test')

    expect(result).not.toHaveProperty('extra')
  })

  it('throws ApiError for invalid data', () => {
    expect(() => validateResponse(testSchema, { id: 'invalid' }, 'test')).toThrow(ApiError)
  })

  it('preserves validation kind, context and ZodError cause', () => {
    expect(() => validateResponse(testSchema, { id: -1, name: '' }, 'test resource')).toThrow(
      expect.objectContaining({
        kind: 'validation',
        message: 'Invalid test resource response.',
        cause: expect.any(ZodError),
      }),
    )
  })
})
