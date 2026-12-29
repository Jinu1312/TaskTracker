import { useState } from 'react'
import { initialsOf } from '../utility/display-name'

// Each keeps at least 4.5:1 contrast with the white initials.
const COLOURS = ['#2f5bea', '#7a3fd1', '#b02a6b', '#a8480b', '#0b6b43', '#0a6a80']

function colourFor(name: string) {
  const sum = Array.from(name).reduce((total, letter) => total + letter.charCodeAt(0), 0)
  return COLOURS[sum % COLOURS.length]
}

// Auth0 gives accounts without a photo a Gravatar link that falls back to its own
// placeholder image. d=404 makes that link fail instead, so the initials are shown.
function realPicture(url: string) {
  if (!URL.canParse(url)) return url
  const parsed = new URL(url)
  if (parsed.hostname.endsWith('gravatar.com')) parsed.searchParams.set('d', '404')
  return parsed.href
}

interface Props {
  name: string
  picture?: string
  size?: 'small' | 'large'
}

export function Avatar({ name, picture, size = 'small' }: Props) {
  const [failedPicture, setFailedPicture] = useState<string>()
  const [loadedPicture, setLoadedPicture] = useState<string>()

  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ backgroundColor: colourFor(name) }}
      aria-hidden="true"
    >
      {initialsOf(name)}
      {picture && picture !== failedPicture && (
        <img
          src={realPicture(picture)}
          alt=""
          referrerPolicy="no-referrer"
          hidden={picture !== loadedPicture}
          onLoad={() => setLoadedPicture(picture)}
          onError={() => setFailedPicture(picture)}
        />
      )}
    </span>
  )
}
