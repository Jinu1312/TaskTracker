const ROWS = [
  { y: 92, width: 150, badge: 'var(--done-soft)', mark: 'var(--done-text)', done: true },
  { y: 152, width: 118, badge: 'var(--in-progress-soft)', mark: 'var(--in-progress-text)', done: false },
  { y: 212, width: 136, badge: 'var(--todo-soft)', mark: 'var(--todo-text)', done: false },
]

export function LoginIllustration() {
  return (
    <svg className="login-illustration" viewBox="0 0 440 320" aria-hidden="true">
      <circle cx="350" cy="88" r="76" fill="var(--primary)" opacity="0.14" />
      <circle cx="82" cy="252" r="58" fill="var(--primary)" opacity="0.1" />

      <rect x="62" y="28" width="316" height="248" rx="22" fill="var(--surface)" stroke="var(--border)" strokeWidth="2" />
      <rect x="86" y="52" width="96" height="12" rx="6" fill="var(--primary)" />
      <circle cx="346" cy="58" r="8" fill="var(--border)" />

      {ROWS.map((row) => (
        <g key={row.y}>
          <rect x="82" y={row.y} width="276" height="48" rx="12" fill="var(--surface-muted)" stroke="var(--border)" />
          <circle cx="108" cy={row.y + 24} r="11" fill={row.badge} stroke={row.mark} strokeWidth="2" />
          {row.done && (
            <path
              d={`m103 ${row.y + 24} 4 4 7-8`}
              fill="none"
              stroke={row.mark}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          <rect x="132" y={row.y + 19} width={row.width} height="10" rx="5" fill="var(--border)" />
          <rect x="302" y={row.y + 14} width="42" height="20" rx="10" fill={row.badge} />
        </g>
      ))}

      <circle cx="374" cy="262" r="32" fill="var(--primary)" />
      <path
        d="m360 262 10 10 18-20"
        fill="none"
        stroke="var(--on-primary)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
