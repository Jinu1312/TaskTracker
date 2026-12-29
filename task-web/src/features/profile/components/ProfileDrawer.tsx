import { CircleAlert, Mail, UserRound, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Modal } from '../../../components/Modal'
import { SaveButton } from '../../../components/SaveButton'
import { useToast } from '../../../lib/toast'
import type { useProfile } from '../hooks/useProfile'
import { Avatar } from './Avatar'

const NAME_MAX_LENGTH = 100

interface Props {
  profile: ReturnType<typeof useProfile>
  onClosed: () => void
}

export function ProfileDrawer({ profile, onClosed }: Props) {
  const showToast = useToast()
  const [name, setName] = useState(profile.name)
  const [nameError, setNameError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)
  const saved = useRef(false)
  const nameInput = useRef<HTMLInputElement>(null)

  async function handleSubmit(event: FormEvent, close: () => void) {
    event.preventDefault()
    if (saving) return
    if (!name.trim()) {
      setNameError('Enter your full name')
      nameInput.current?.focus()
      return
    }

    setSaving(true)
    setSaveError('')
    try {
      await profile.saveName(name.trim())
      saved.current = true
      close()
    } catch (error) {
      setSaveError((error as Error).message)
      showToast('error', "Your profile wasn't saved")
    } finally {
      setSaving(false)
    }
  }

  function handleClosed() {
    if (saved.current) showToast('success', 'Profile updated')
    onClosed()
  }

  return (
    <Modal title="My Profile" variant="drawer" busy={saving} onClosed={handleClosed}>
      {(close) => (
        <form className="drawer-form" noValidate onSubmit={(event) => handleSubmit(event, close)}>
          <div className="profile-summary">
            <Avatar name={profile.name} picture={profile.picture} size="large" />
            <p className="user-menu-full-name">{profile.name}</p>
          </div>

          {profile.loadError && (
            <p className="alert">Your saved name couldn't be loaded: {profile.loadError}</p>
          )}

          <div className="field">
            <label htmlFor="profile-name">Full name</label>
            <div className="input-with-icon">
              <UserRound size={18} />
              <input
                ref={nameInput}
                id="profile-name"
                data-initial-focus
                autoComplete="name"
                maxLength={NAME_MAX_LENGTH}
                value={name}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? 'profile-name-error' : undefined}
                onChange={(event) => {
                  setName(event.target.value)
                  setNameError('')
                }}
              />
            </div>
            {nameError && (
              <p id="profile-name-error" className="field-error">
                <CircleAlert size={16} />
                {nameError}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="profile-email">Email</label>
            <div className="input-with-icon">
              <Mail size={18} />
              <input id="profile-email" type="email" value={profile.email ?? ''} readOnly />
            </div>
          </div>

          {saveError && (
            <p className="alert" role="alert">
              {saveError}
            </p>
          )}

          <div className="modal-actions drawer-actions">
            <button type="button" className="button-secondary" disabled={saving} onClick={close}>
              <X size={20} />
              Cancel
            </button>
            <SaveButton saving={saving} />
          </div>
        </form>
      )}
    </Modal>
  )
}
