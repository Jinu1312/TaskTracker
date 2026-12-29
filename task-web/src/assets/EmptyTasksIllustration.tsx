export function EmptyTasksIllustration() {
  return (
    <svg width="200" height="150" viewBox="0 0 200 150" aria-hidden="true">
      <ellipse cx="100" cy="134" rx="74" ry="9" fill="var(--border)" />
      <circle cx="150" cy="42" r="26" fill="var(--primary-soft)" />
      <circle cx="42" cy="78" r="16" fill="var(--primary-soft)" />

      <rect x="56" y="22" width="88" height="110" rx="12" fill="var(--surface)" stroke="var(--control-border)" strokeWidth="2.5" />
      <rect x="80" y="13" width="40" height="18" rx="8" fill="var(--primary)" />

      {[52, 76, 100].map((y) => (
        <g key={y}>
          <circle cx="75" cy={y} r="6" fill="none" stroke="var(--control-border)" strokeWidth="2" />
          <rect x="89" y={y - 4} width="40" height="8" rx="4" fill="var(--border)" />
        </g>
      ))}

      <circle cx="144" cy="116" r="18" fill="var(--primary)" />
      <path d="M144 108v16M136 116h16" stroke="var(--on-primary)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
