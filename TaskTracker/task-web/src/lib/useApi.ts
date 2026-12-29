import { useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'

export function useApi() {
  const { getAccessTokenSilently } = useAuth0()

  return useCallback(
    async <T,>(path: string, method = 'GET', body?: unknown): Promise<T> => {
      const token = await getAccessTokenSilently()
      const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      })

      if (!response.ok) throw new Error(`Request failed (${response.status})`)

      const text = await response.text()
      return (text ? JSON.parse(text) : undefined) as T
    },
    [getAccessTokenSilently],
  )
}
