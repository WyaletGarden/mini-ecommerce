import axios from 'axios'

import { ApiError } from '@/services/api/api-error'

const MAX_QUERY_RETRIES = 1

export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_QUERY_RETRIES) {
    return false
  }

  if (axios.isCancel(error)) {
    return false
  }

  if (!(error instanceof ApiError)) {
    return false
  }

  switch (error.kind) {
    case 'network':
    case 'timeout':
      return true

    case 'http':
      return error.status !== undefined && error.status >= 500 && error.status <= 599

    default:
      return false
  }
}
