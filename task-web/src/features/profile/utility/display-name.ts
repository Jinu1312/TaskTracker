interface AccountName {
  name?: string
  email?: string
}

/** john.doe@gmail.com → John Doe */
export function nameFromEmail(email: string) {
  return email
    .split('@')[0]
    .split('+')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
}

export function accountDisplayName({ name, email }: AccountName) {
  // Auth0 fills `name` with the email address when an account signed up without a name.
  if (name && !name.includes('@')) return name
  return nameFromEmail(email ?? name ?? '') || 'My account'
}

export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/)
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words
  return letters.map((word) => Array.from(word)[0] ?? '').join('').toUpperCase()
}
