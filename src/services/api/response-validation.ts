import type { z } from 'zod'

import { ApiError } from '@/services/api/api-error'

export function validateResponse<T>(schema: z.ZodType<T>, data: unknown, resource: string): T {
  const result = schema.safeParse(data)

  if (!result.success) {
    throw new ApiError(`Invalid ${resource} response.`, {
      kind: 'validation',
      cause: result.error,
    })
  }

  return result.data
}
