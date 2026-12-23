import { useId } from "react";

/** A magpie with something shiny. */
export function Bird({ className = "" }: { className?: string }) {
  // Its own id each time: a gradient inside a hidden copy of the bird wouldn't draw
  const sheen = useId();
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={sheen} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#0b8f86" />
          <stop offset="1" stopColor="#1e5bd6" />
        </linearGradient>
      </defs>
      <path d="M25 35 3 53.5l5.5 4L33 44z" fill={`url(#${sheen})`} />
      <path d="M31 45v8m7-9v9M27.5 53H33m2 0h5.5" stroke="#10161d" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M20 35c1-11 12-15 20-17 1.5-8 13-9 15-.5l6 3.5-6 1.5C55 38 45 47 32 46c-7-.5-12.5-5-12-11z" fill="#10161d" />
      <path d="M44 28c4 0 8-1.5 10.5-3.5C54 37 45 45.5 34 45c6-3 8-10 10-17z" fill="#fff" />
      <path d="M22 36c5-8 13-10 19-7-2 8-10 12-19 7z" fill={`url(#${sheen})`} />
      <path d="M27 31c4-2.5 8-3 11-2" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="49" cy="18.5" r="1.7" fill="#fff" />
      <circle cx="58.5" cy="27" r="3.7" fill="none" stroke="#e0a21b" strokeWidth="2.2" />
    </svg>
  );
}
