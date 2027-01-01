export function LogoIcon() {
  return (
    <svg className="icon" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--primary)" />
      <path
        d="m9 16.5 4.8 4.8L23.5 11"
        fill="none"
        stroke="var(--on-primary)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const LINE_ICON = {
  className: 'icon',
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export function SearchIcon() {
  return (
    <svg {...LINE_ICON}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  )
}

export function ClearIcon() {
  return (
    <svg {...LINE_ICON}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function HistoryIcon() {
  return (
    <svg {...LINE_ICON}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5M12 7v5l3 2" />
    </svg>
  )
}
