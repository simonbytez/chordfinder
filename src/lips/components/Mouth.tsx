// The mouth on the front page, forever saying "read my lips".
const LIPS = [
  "M12 60C50 26 84 16 110 30C136 16 170 26 208 60C176 92 146 104 110 104C74 104 44 92 12 60Z",
  "M34 60C60 22 88 8 110 22C132 8 160 22 186 60C166 104 140 122 110 122C80 122 54 104 34 60Z",
  "M10 62C50 38 84 30 110 42C136 30 170 38 210 62C176 82 146 90 110 90C74 90 44 82 10 62Z",
  "M18 60C52 24 84 12 110 26C136 12 168 24 202 60C172 100 142 116 110 116C78 116 48 100 18 60Z",
  "M10 62C50 34 84 26 110 38C136 26 170 34 210 62C176 88 146 97 110 97C74 97 44 88 10 62Z",
];
const GAPS = [
  "M36 60C70 50 150 50 184 60C156 76 140 82 110 82C80 82 64 76 36 60Z",
  "M66 60C82 40 138 40 154 60C144 92 130 102 110 102C90 102 76 92 66 60Z",
  "M34 62C70 60 150 60 186 62C156 63 140 64 110 64C80 64 64 63 34 62Z",
  "M46 60C74 40 146 40 174 60C154 88 134 96 110 96C86 96 66 88 46 60Z",
  "M36 62C70 54 150 54 184 62C156 72 140 76 110 76C80 76 64 72 36 62Z",
];
// read, my, lips: which shape, and when
const ORDER = [2, 1, 4, 2, 3, 4, 0, 2, 4, 2, 2];
const TIMES = "0;0.08;0.17;0.27;0.36;0.44;0.52;0.6;0.68;0.76;1";
const over = (paths: string[]) => ({ values: ORDER.map((i) => paths[i]).join(";"), keyTimes: TIMES, dur: "2.6s", repeatCount: "indefinite" });

export function Mouth({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 130" className={className} aria-hidden="true">
      <path d={LIPS[0]} fill="var(--lip)"><animate attributeName="d" {...over(LIPS)} /></path>
      <path d={GAPS[0]} fill="var(--ink)"><animate attributeName="d" {...over(GAPS)} /></path>
      <path d="M62 38Q78 27 92 26" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}
