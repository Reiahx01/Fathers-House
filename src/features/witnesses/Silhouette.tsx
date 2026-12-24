/** A crayon-style figure for a witness with no free portrait (the same hand as The Path, Drawn). Decorative. */

export function Silhouette() {
  return (
    <svg className="wt-sil" viewBox="0 0 400 500" aria-hidden="true" focusable="false">
      <rect width="400" height="500" fill="#161d3d" />
      <circle cx="200" cy="200" r="150" fill="#c3a6ff" opacity="0.14" />
      <circle cx="200" cy="200" r="95" fill="#f4b63c" opacity="0.12" />
      <path d="M70 120 l3 7 8 1 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 -1z M320 90 l3 7 8 1 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 -1z M330 260 l2 5 6 1 -4 4 1 6 -5 -3 -5 3 1 -6 -4 -4 6 -1z" fill="#f4b63c" />
      <path d="M120 500 C125 380 160 330 200 330 C240 330 275 380 280 500 Z" fill="#7a5ab8" />
      <path d="M150 420 q50 -26 100 0 M140 465 q60 -30 120 0" stroke="#9b7ad1" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M200 150 C238 150 258 182 256 220 C254 262 232 292 200 292 C168 292 146 262 144 220 C142 182 162 150 200 150 Z" fill="#c98d62" />
      <path d="M144 214 C142 170 170 140 202 142 C236 144 258 170 256 214 C240 186 224 178 200 178 C176 178 160 188 144 214 Z" fill="#2b2a33" />
      <path d="M176 232 q8 6 16 0 M210 232 q8 6 16 0" stroke="#2b2a33" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M186 262 q14 9 28 0" stroke="#2b2a33" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M118 120 q82 -60 164 0" stroke="#f7e3a1" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="10 9" opacity="0.7" />
    </svg>
  );
}
