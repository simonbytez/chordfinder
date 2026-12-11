/** A little side-view semi, drawn in currentColor. */
export function TruckGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 20" className={className} aria-hidden fill="currentColor">
      <rect x="1" y="2" width="17" height="11" rx="1" />
      <path d="M19 6h5.2a1.5 1.5 0 0 1 1.2.6l3.3 4.4c.2.3.3.6.3.9V13H19z" />
      <path d="M21 7.4h3l2 2.6h-5z" fill="var(--glyph-window, #fff)" opacity=".85" />
      <rect x="1" y="13.5" width="28.5" height="1.6" rx=".5" />
      <circle cx="6" cy="16.6" r="2.4" />
      <circle cx="12" cy="16.6" r="2.4" />
      <circle cx="25" cy="16.6" r="2.4" />
    </svg>
  );
}
