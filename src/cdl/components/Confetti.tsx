"use client";

import { useEffect, useState } from "react";

const COLORS = ["#f2b705", "#0f6b4a", "#1f4e9c", "#c4372c", "#ffffff", "#e8710a"];

export type Piece = { left: number; delay: number; dur: number; dx: number; rot: number; color: string; w: number; h: number };

/** Random confetti pieces. Call from an event handler, not during render. Empty when the viewer prefers reduced motion. */
export function makeConfetti(count = 90): Piece[] {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return [];
  return Array.from({ length: count }, () => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.5,
    dur: 1.8 + Math.random() * 1.6,
    dx: (Math.random() - 0.5) * 240,
    rot: (Math.random() - 0.5) * 1080,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 10,
  }));
}

/** A short burst of confetti. Mount it with fresh pieces (and a fresh key) to fire. */
export function Confetti({ pieces }: { pieces: Piece[] }) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setGone(true), 4000);
    return () => clearTimeout(t);
  }, []);

  if (gone || !pieces.length) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {pieces.map((b, i) => (
        <span
          key={i}
          className="absolute top-0 block rounded-[2px] shadow-sm"
          style={
            {
              left: `${b.left}%`,
              width: b.w,
              height: b.h,
              background: b.color,
              animation: `rr-confetti ${b.dur}s cubic-bezier(.25,.6,.4,1) ${b.delay}s both`,
              "--dx": `${b.dx}px`,
              "--rot": `${b.rot}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
