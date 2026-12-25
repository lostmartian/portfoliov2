// A small hand-drawn Santa hat, in the same flat pastel style as PastelIcon. It only shows in
// the winter season (.season-only in globals.css); place it with position classes on something
// that is `relative`, e.g. perched on the corner of a photo.

export function SantaHat({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={`season-only pointer-events-none ${className}`}>
      <path d="M5.5 29C6 17 13 7.5 22.5 7.5c6.500 0 10.500 4.500 12 10.500l-3.600 1.200c-1.200-3-3-4.600-5.200-4.800 2.600 4 4 9 4.300 14.600Z" fill="#f2705e" />
      <path d="M9.500 26.500C10.500 18 15 11.500 21.500 9.800" fill="none" stroke="#ff9a8a" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="3" y="26.500" width="29.500" height="7.500" rx="3.750" fill="#fff" stroke="#d9e0ec" strokeWidth="0.700" />
      <circle cx="33.200" cy="19.800" r="3.700" fill="#fff" stroke="#d9e0ec" strokeWidth="0.700" />
    </svg>
  );
}
