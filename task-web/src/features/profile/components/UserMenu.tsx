import { useAuth0 } from '@auth0/auth0-react'
import { ChevronDown, LogOut, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useProfile } from '../hooks/useProfile'
import { Avatar } from './Avatar'
import { ProfileDrawer } from './ProfileDrawer'
import '../profile.css'

export function UserMenu() {
  const { logout } = useAuth0()
  const profile = useProfile()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    function closeOnOutsidePress(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
  }, [menuOpen])

  function openProfile() {
    // The menu item is about to be hidden, so focus returns to the avatar when the drawer closes.
    trigger.current?.focus()
    setMenuOpen(false)
    setProfileOpen(true)
  }

  if (profile.loading) {
    return (
      <div className="user-menu-loading" role="status">
        <span className="visually-hidden">Loading your profile</span>
        <span className="skeleton skeleton-avatar" />
        <span className="skeleton skeleton-name" />
      </div>
    )
  }

  return (
    <>
      <div
        ref={container}
        className="user-menu"
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !menuOpen) return
          setMenuOpen(false)
          trigger.current?.focus()
        }}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
        }}
      >
        <button
          ref={trigger}
          className="user-menu-trigger"
          aria-label={`${profile.name}, account menu`}
          aria-expanded={menuOpen}
          aria-controls="account-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Avatar name={profile.name} picture={profile.picture} />
          <span className="user-menu-name">{profile.name}</span>
          <ChevronDown className="user-menu-chevron" size={16} />
        </button>

        <div id="account-menu" className={`user-menu-panel${menuOpen ? ' user-menu-panel-open' : ''}`}>
          <div className="user-menu-summary">
            <Avatar name={profile.name} picture={profile.picture} />
            <div>
              <p className="user-menu-full-name">{profile.name}</p>
              <p className="user-menu-email">{profile.email}</p>
            </div>
          </div>
          <button className="user-menu-item" onClick={openProfile}>
            <UserRound size={18} />
            My Profile
          </button>
          <button
            className="user-menu-item"
            onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {profileOpen && <ProfileDrawer profile={profile} onClosed={() => setProfileOpen(false)} />}
    </>
  )
}
