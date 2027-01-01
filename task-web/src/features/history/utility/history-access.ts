import type { User } from '@auth0/auth0-react'

/**
 * The only rule for who can see history. The History link, its pages and the "View history" actions
 * all ask this function. It hides screens, it doesn't protect data: the API has to check access too.
 */
// Later: return true only for admins (for example by an Auth0 role claim)
export const canViewHistory: (user: User | undefined) => boolean = () => true
