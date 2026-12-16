const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

if (!apiBaseUrl?.trim()) {
  throw new Error('Missing environment variable: VITE_API_BASE_URL')
}

export const env = {
  apiBaseUrl: apiBaseUrl.trim().replace(/\/+$/, ''),
} as const
