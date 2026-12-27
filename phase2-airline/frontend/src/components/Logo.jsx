export default function Logo({ size = 28 }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="var(--accent-fill)" />
      <path d="M6 19.5C12 19 19 15.5 26 7.5C22.5 15 15 20.5 6 19.5Z" fill="#ffffff" />
      <path d="M8 23.5C13.5 23 19.5 20.5 25.5 13.5C22.5 20 16.5 24 8 23.5Z" fill="#ffffff" opacity="0.85" />
      <path d="M11 27C15.5 26.7 20 25 24 20.5C21.5 25 17 27.3 11 27Z" fill="#ffffff" opacity="0.7" />
    </svg>
  );
}
