import { useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'

const UNREACHABLE = "Can't reach the server. Check your connection and try again."

export class ApiError extends Error {
  /** The HTTP status, or null when the server couldn't be reached. */
  readonly status: number | null

  constructor(message: string, status: number | null, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ApiError'
    this.status = status
  }
}

async function errorMessage(response: Response) {
  const fallback = `Request failed (${response.status})`
  try {
    const problem = (await response.json()) as { detail?: string; message?: string; title?: string }
    return problem.detail ?? problem.message ?? problem.title ?? fallback
  } catch {
    // Not every error has a JSON body, for example one sent by a proxy.
    return fallback
  }
}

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
      }).catch((cause: unknown) => {
        throw new ApiError(UNREACHABLE, null, { cause })
      })

      if (!response.ok) throw new ApiError(await errorMessage(response), response.status)

      const text = await response.text()
      return (text ? JSON.parse(text) : undefined) as T
    },
    [getAccessTokenSilently],
  )
}
