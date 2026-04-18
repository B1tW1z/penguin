export default function PenguinIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <ellipse cx="32" cy="32" rx="28" ry="30" fill="#f48645" stroke="#111" strokeWidth="3" />
      <path d="M17 48c0-11 2-24 11-29 3-2 7-3 9-7 1-2 4-1 5 1 2 4 7 6 9 11 4 8 4 18 4 24 0 4-1 8-5 8-3 0-3-3-4-5-1-3-3-7-4-10-1 8-1 16-1 18 0 3-2 5-5 5h-7c-3 0-5-2-5-5 0-3 0-10-1-18-1 3-3 7-4 10-1 2-1 5-4 5-4 0-4-4-4-8z" fill="#111" />
      <path d="M31 22c0 6-1 10-1 18s2 16 2 18h8c0-3-2-10-2-18s1-12 1-18c-2-2-6-2-8 0z" fill="#efefef" />
      <circle cx="38" cy="16" r="3.8" fill="#efefef" />
      <circle cx="38.4" cy="16.1" r="1.6" fill="#111" />
      <path d="M40 20c3 1 5 2 6 3-3 2-5 2-7 1z" fill="#f48645" />
    </svg>
  )
}
