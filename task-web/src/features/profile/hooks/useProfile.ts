import { useAuth0 } from '@auth0/auth0-react'
import { useEffect, useState } from 'react'
import { useApi } from '../../../lib/useApi'
import { accountDisplayName } from '../utility/display-name'

interface ProfileResponse {
  name: string | null
}

export function useProfile() {
  const { user } = useAuth0()
  const request = useApi()
  const [savedName, setSavedName] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    request<ProfileResponse>('/api/users/me')
      .then((profile) => setSavedName(profile.name))
      .catch((error: Error) => setLoadError(error.message))
      .finally(() => setLoading(false))
  }, [request])

  async function saveName(name: string) {
    const profile = await request<ProfileResponse>('/api/users/me', 'PUT', { name })
    setSavedName(profile.name)
    setLoadError('')
  }

  return {
    name: savedName ?? accountDisplayName({ name: user?.name, email: user?.email }),
    email: user?.email,
    picture: user?.picture,
    loading,
    loadError,
    saveName,
  }
}
