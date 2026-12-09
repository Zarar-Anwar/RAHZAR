export function RobotMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="none">
      <path d="M24 6v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="24" cy="4.5" r="2" fill="currentColor" />
      <rect
        x="8"
        y="13"
        width="32"
        height="24"
        rx="8"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="18" cy="24" r="2.4" fill="currentColor" />
      <circle cx="30" cy="24" r="2.4" fill="currentColor" />
      <path
        d="M18 31h12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M8 23H4M44 23h-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M16 37v4M32 37v4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
