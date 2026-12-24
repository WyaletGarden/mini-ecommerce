import axios from 'axios'

import { env } from '@/constants/env'
import { isCancelledError, normalizeApiError } from '@/services/api/api-error'

export const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 10_000,
  headers: {
    Accept: 'application/json',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isCancelledError(error)) {
      return Promise.reject(error)
    }

    return Promise.reject(normalizeApiError(error))
  },
)
