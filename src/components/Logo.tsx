/** The Fairweather mark: a sun half behind a cloud line, on rain blue. */
export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#2c6e9b" />
      <circle cx="12" cy="13" r="5" fill="#fbf1d6" />
      <path d="M4.5 16.5h15" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      <path d="M7 19.5h10" stroke="#dceaf4" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
