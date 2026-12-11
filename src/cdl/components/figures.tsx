// Diagrams a lesson can drop in with { type: "figure", figure: "<id>" }.
// Each is drawn about 400 units wide so labels stay readable on a phone.
import type { FigureId } from "@cdl/content/types";

const INK = "var(--ink)";
const MUTED = "var(--muted)";
const LINE = "var(--line)";
const CARD = "var(--card)";
const ROAD = "var(--road)";
const SIGN = "var(--sign)";
const AMBER = "var(--amber)";
const BAD = "var(--bad)";
const GOOD = "var(--good)";
const BLUE = "var(--blue)";

function Svg({ h, label, children }: { h: number; label: string; children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 400 ${h}`} className="h-auto w-full" role="img" aria-label={label} fontFamily="inherit">
      {children}
    </svg>
  );
}

function T({ x, y, children, size = 12, weight = 600, fill = INK, anchor = "start" }: {
  x: number; y: number; children: React.ReactNode; size?: number; weight?: number; fill?: string; anchor?: "start" | "middle" | "end";
}) {
  return <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor}>{children}</text>;
}

function Arrow({ x1, y1, x2, y2, color = INK, w = 2 }: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const s = 7;
  const p = (da: number) => `${x2 - s * Math.cos(a + da)},${y2 - s * Math.sin(a + da)}`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - 3 * Math.cos(a)} y2={y2 - 3 * Math.sin(a)} stroke={color} strokeWidth={w} />
      <polygon points={`${x2},${y2} ${p(0.45)} ${p(-0.45)}`} fill={color} />
    </g>
  );
}

function MiniTruck({ x, y, scale = 1, facing = 1 }: { x: number; y: number; scale?: number; facing?: 1 | -1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * facing} ${scale})`}>
      <rect x="-40" y="-14" width="52" height="22" rx="2" fill={MUTED} />
      <path d="M14 -8 h10 l8 8 v8 h-18 z" fill={SIGN} />
      <circle cx="-30" cy="10" r="4.5" fill={INK} />
      <circle cx="-20" cy="10" r="4.5" fill={INK} />
      <circle cx="24" cy="10" r="4.5" fill={INK} />
    </g>
  );
}

// ── Stopping distance at 55 mph ─────────────────────────────────────────────
function StoppingDistance() {
  const s = 350 / 451;
  const segs = [
    { ft: 142, label: "Perception", time: "1¾ sec", color: AMBER, text: INK },
    { ft: 61, label: "Reaction", time: "¾ sec", color: BLUE, text: "#fff" },
    { ft: 32, label: "Air brake lag", time: "½ sec", color: MUTED, text: "#fff" },
    { ft: 216, label: "Braking", time: "", color: BAD, text: "#fff" },
  ];
  let x = 25;
  const bars = segs.map((g) => {
    const w = g.ft * s;
    const out = { ...g, x, w };
    x += w;
    return out;
  });
  const field = 360 * s;
  return (
    <Svg h={290} label="Stopping distance at 55 mph: 142 feet perception, 61 feet reaction, 32 feet air brake lag, 216 feet braking, over 450 feet total">
      <T x={25} y={20} size={13} weight={800}>Stopping from 55 mph, dry road, good brakes</T>
      <MiniTruck x={50} y={52} scale={0.8} />
      <line x1={25} y1={68} x2={375} y2={68} stroke={LINE} strokeWidth="2" />
      {bars.map((b) => (
        <g key={b.label}>
          <rect x={b.x} y={74} width={b.w} height={34} fill={b.color} />
          {b.w > 40 && <T x={b.x + b.w / 2} y={96} anchor="middle" fill={b.text} weight={800} size={13}>{b.ft} ft</T>}
        </g>
      ))}
      <path d={`M25 118 v6 H${25 + 419 * s - 32 * s} v-6`} fill="none" stroke={INK} strokeWidth="1.5" />
      <T x={25} y={140} size={12} weight={700}>419 ft without brake lag (hydraulic brakes)</T>
      <path d={`M25 150 v6 H375 v-6`} fill="none" stroke={BAD} strokeWidth="1.5" />
      <T x={375} y={172} size={12} weight={800} anchor="end" fill={BAD}>Over 450 ft with air brakes</T>
      {bars.map((b, i) => (
        <g key={b.label} transform={`translate(${25 + (i % 2) * 180} ${196 + Math.floor(i / 2) * 22})`}>
          <rect width="12" height="12" y="-10" rx="2" fill={b.color} />
          <T x={18} y={0} size={12}>{b.label}{b.time ? ` · ${b.time}` : ""} · {b.ft} ft</T>
        </g>
      ))}
      <rect x={25} y={252} width={field} height={18} fill={GOOD} opacity=".85" />
      {Array.from({ length: 11 }, (_, i) => (
        <line key={i} x1={25 + (30 + i * 30) * s} y1={252} x2={25 + (30 + i * 30) * s} y2={270} stroke="#fff" strokeWidth="1.2" opacity=".8" />
      ))}
      <T x={25} y={286} size={11} fill={MUTED}>A football field with end zones is 360 ft. You need more than that.</T>
    </Svg>
  );
}

// ── Warning triangles ───────────────────────────────────────────────────────
function Tri({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y - 9} L${x + 8} ${y + 6} L${x - 8} ${y + 6} Z`} fill="none" stroke={BAD} strokeWidth="3" strokeLinejoin="round" />;
}

function Triangles() {
  const road = (y: number, divided: boolean) => (
    <g>
      <rect x="0" y={y} width="400" height="64" fill={ROAD} />
      <rect x="0" y={y + 64} width="400" height="22" fill={MUTED} opacity=".35" />
      {divided ? (
        <line x1="0" y1={y + 32} x2="400" y2={y + 32} stroke="#fff" strokeWidth="2" strokeDasharray="14 12" />
      ) : (
        <line x1="0" y1={y + 32} x2="400" y2={y + 32} stroke={AMBER} strokeWidth="3" strokeDasharray="14 12" />
      )}
      <line x1="0" y1={y + 64} x2="400" y2={y + 64} stroke="#fff" strokeWidth="2" />
    </g>
  );
  return (
    <Svg h={330} label="Warning triangle placement. Two-lane road: 10 feet behind on the traffic side, 100 feet behind, 100 feet ahead. Divided highway: 10, 100 and 200 feet behind.">
      <T x={0} y={14} size={13} weight={800}>Two-lane or undivided road</T>
      {road(26, false)}
      <Arrow x1={70} y1={74} x2={120} y2={74} color="#fff" />
      <Arrow x1={330} y1={42} x2={280} y2={42} color="#fff" />
      <MiniTruck x={230} y={100} scale={0.85} />
      <Tri x={186} y={84} />
      <Tri x={60} y={100} />
      <Tri x={360} y={100} />
      <T x={186} y={136} anchor="middle" size={11}>10 ft</T>
      <T x={60} y={136} anchor="middle" size={11}>100 ft behind</T>
      <T x={360} y={136} anchor="middle" size={11}>100 ft ahead</T>

      <T x={0} y={180} size={13} weight={800}>Divided highway or one-way road</T>
      {road(192, true)}
      <Arrow x1={40} y1={208} x2={90} y2={208} color="#fff" />
      <Arrow x1={40} y1={240} x2={90} y2={240} color="#fff" />
      <MiniTruck x={340} y={266} scale={0.85} />
      <Tri x={296} y={250} />
      <Tri x={200} y={266} />
      <Tri x={60} y={266} />
      <T x={296} y={302} anchor="middle" size={11}>10 ft</T>
      <T x={200} y={302} anchor="middle" size={11}>100 ft</T>
      <T x={60} y={302} anchor="middle" size={11}>200 ft</T>
      <T x={0} y={324} size={11} fill={MUTED}>Not to scale. Behind a hill or curve, move the rear one back 100–500 ft.</T>
    </Svg>
  );
}

// ── Air pressure gauge ──────────────────────────────────────────────────────
function AirGauge() {
  const cx = 104, cy = 128, r = 88;
  const ang = (p: number) => ((135 + (270 * p) / 150) * Math.PI) / 180;
  const pt = (p: number, rr: number) => [cx + rr * Math.cos(ang(p)), cy + rr * Math.sin(ang(p))] as const;
  const arc = (a: number, b: number, rr: number) => {
    const [x1, y1] = pt(a, rr), [x2, y2] = pt(b, rr);
    return `M${x1} ${y1} A${rr} ${rr} 0 ${(270 * (b - a)) / 150 > 180 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  const marks = [
    { p: 150, label: "150", text: "Safety valve opens", color: BAD },
    { p: 125, label: "~125", text: "Cut-out: pumping stops", color: GOOD },
    { p: 100, label: "~100", text: "Cut-in: pumping starts", color: GOOD },
    { p: 60, label: "60", text: "Warning on by here", color: AMBER },
    { p: 32, label: "20–45", text: "Spring brakes come on", color: BAD },
  ];
  const [nx, ny] = pt(118, r - 22);
  return (
    <Svg h={250} label="Air pressure gauge: spring brakes come on between 20 and 45 psi, low air warning before 60, governor cut-in about 100, cut-out about 125, safety valve 150">
      <circle cx={cx} cy={cy} r={r + 12} fill={ROAD} />
      <circle cx={cx} cy={cy} r={r + 6} fill={CARD} />
      <path d={arc(0, 150, r - 6)} fill="none" stroke={LINE} strokeWidth="10" />
      <path d={arc(20, 45, r - 6)} fill="none" stroke={BAD} strokeWidth="10" />
      <path d={arc(100, 125, r - 6)} fill="none" stroke={GOOD} strokeWidth="10" />
      {Array.from({ length: 16 }, (_, i) => {
        const p = i * 10;
        const [x1, y1] = pt(p, r - 13), [x2, y2] = pt(p, r - (p % 30 === 0 ? 26 : 19));
        return <line key={p} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={p % 30 === 0 ? 2.5 : 1.2} />;
      })}
      {[0, 30, 60, 90, 120, 150].map((p) => {
        const [x, y] = pt(p, r - 40);
        return <T key={p} x={x} y={y + 4} anchor="middle" size={12} weight={800}>{p}</T>;
      })}
      {(() => {
        const [x1, y1] = pt(60, r - 2), [x2, y2] = pt(60, r - 22);
        return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={AMBER} strokeWidth="5" />;
      })()}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={BAD} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="7" fill={INK} />
      <T x={cx} y={cy + 40} anchor="middle" size={11} fill={MUTED} weight={700}>PSI</T>
      {marks.map((m, i) => (
        <g key={m.p} transform={`translate(218 ${40 + i * 46})`}>
          <rect x="0" y="-13" width="6" height="30" rx="2" fill={m.color} />
          <T x={14} y={0} size={14} weight={800}>{m.label} psi</T>
          <T x={14} y={15} size={11} fill={MUTED}>{m.text}</T>
        </g>
      ))}
    </Svg>
  );
}

// ── Air brake system ───────────────────────────────────────────────────────
function Box({ x, y, w, h, title, sub, stroke = INK, rx = 6 }: { x: number; y: number; w: number; h: number; title: string; sub?: string; stroke?: string; rx?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={CARD} stroke={stroke} strokeWidth="2.5" />
      <T x={x + w / 2} y={y + h / 2 + (sub ? -2 : 4)} anchor="middle" size={13} weight={800}>{title}</T>
      {sub && <T x={x + w / 2} y={y + h / 2 + 13} anchor="middle" size={10.5} fill={MUTED}>{sub}</T>}
    </g>
  );
}

function AirSystem() {
  return (
    <Svg h={410} label="Air brake system: compressor and governor fill the supply tank, which feeds the primary and secondary tanks, through the foot valve to the rear and front brakes">
      <Box x={50} y={10} w={140} h={44} title="Compressor" sub="pumps air" />
      <Box x={214} y={10} w={140} h={44} title="Governor" sub="cut-in ~100 · cut-out ~125" />
      <line x1={190} y1={32} x2={214} y2={32} stroke={MUTED} strokeWidth="2" strokeDasharray="4 3" />
      <Arrow x1={120} y1={54} x2={120} y2={84} />
      <Box x={100} y={84} w={200} h={42} title="Supply (wet) tank" rx={21} />
      <T x={6} y={100} size={11} weight={700}>Safety valve</T>
      <T x={6} y={114} size={11} fill={MUTED}>opens at 150</T>
      <line x1={200} y1={126} x2={200} y2={136} stroke={INK} strokeWidth="2" />
      <path d="M194 136 h12 l-6 7 z" fill={INK} />
      <T x={212} y={142} size={11} fill={MUTED}>drain daily</T>
      <Arrow x1={160} y1={126} x2={118} y2={164} color={SIGN} w={2.5} />
      <Arrow x1={240} y1={126} x2={282} y2={164} color={BLUE} w={2.5} />
      <Box x={40} y={164} w={150} h={40} title="Primary tank" stroke={SIGN} rx={20} />
      <Box x={210} y={164} w={150} h={40} title="Secondary tank" stroke={BLUE} rx={20} />
      <Arrow x1={115} y1={204} x2={160} y2={238} color={SIGN} w={2.5} />
      <Arrow x1={285} y1={204} x2={240} y2={238} color={BLUE} w={2.5} />
      <Box x={130} y={238} w={140} h={46} title="Foot valve" sub="the brake pedal" />
      <Arrow x1={165} y1={284} x2={110} y2={318} color={SIGN} w={2.5} />
      <Arrow x1={235} y1={284} x2={290} y2={318} color={BLUE} w={2.5} />
      <Box x={20} y={318} w={170} h={46} title="Rear brakes" sub="with spring brakes" stroke={SIGN} />
      <Box x={210} y={318} w={170} h={46} title="Front brakes" stroke={BLUE} />
      <rect x={20} y={384} width={12} height={12} rx={2} fill={SIGN} />
      <T x={38} y={394} size={11.5}>Primary: usually rear axles</T>
      <rect x={210} y={384} width={12} height={12} rx={2} fill={BLUE} />
      <T x={228} y={394} size={11.5}>Secondary: usually front axle</T>
    </Svg>
  );
}

// ── S-cam drum brake ────────────────────────────────────────────────────────
function SCam() {
  const cx = 250, cy = 122, R = 92;
  const arc = (r: number, a1: number, a2: number) => {
    const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
    const [x1, y1] = p(a1), [x2, y2] = p(a2);
    return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  const cam = { x: cx, y: cy + 68 };
  return (
    <Svg h={330} label="S-cam drum brake: the brake chamber pushes the push rod, which turns the slack adjuster and the S-cam, spreading the shoes and linings against the drum">
      <circle cx={cx} cy={cy} r={R} fill={CARD} stroke={INK} strokeWidth="9" />
      <path d={arc(77, 112, 248)} fill="none" stroke={AMBER} strokeWidth="10" />
      <path d={arc(77, 292, 428)} fill="none" stroke={AMBER} strokeWidth="10" />
      <path d={arc(65, 114, 246)} fill="none" stroke={MUTED} strokeWidth="8" />
      <path d={arc(65, 294, 426)} fill="none" stroke={MUTED} strokeWidth="8" />
      <circle cx={cx} cy={cy - 68} r="7" fill={INK} />
      <path d={`M${cam.x - 12} ${cam.y + 2} c 0 -14 24 -6 24 -18 M${cam.x + 12} ${cam.y - 2} c 0 14 -24 6 -24 18`} fill="none" stroke={BAD} strokeWidth="6" strokeLinecap="round" />
      <line x1={cam.x} y1={cam.y} x2={170} y2={244} stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <circle cx={cam.x} cy={cam.y} r="4" fill={CARD} />
      <circle cx={170} cy={244} r="5" fill={CARD} />
      <line x1={92} y1={244} x2={170} y2={244} stroke={INK} strokeWidth="5" />
      <rect x={10} y={214} width={82} height={60} rx={12} fill={BLUE} />
      <T x={51} y={248} anchor="middle" size={11} weight={800} fill="#fff">Brake</T>
      <T x={51} y={262} anchor="middle" size={11} weight={800} fill="#fff">chamber</T>
      <T x={131} y={236} anchor="middle" size={11}>push rod</T>
      <T x={176} y={274} size={11} weight={800}>slack adjuster</T>
      <line x1={cam.x + 14} y1={cam.y + 6} x2={318} y2={248} stroke={INK} />
      <T x={322} y={252} size={11} weight={800} fill={BAD}>S-cam</T>
      <line x1={cx - 9} y1={cy - 70} x2={128} y2={22} stroke={INK} />
      <T x={30} y={22} size={11}>anchor pin</T>
      <line x1={cx - 77} y1={cy - 6} x2={84} y2={96} stroke={INK} />
      <T x={30} y={100} size={11} weight={800}>lining</T>
      <line x1={cx - 65} y1={cy + 22} x2={84} y2={150} stroke={INK} />
      <T x={30} y={154} size={11}>shoe</T>
      <line x1={cx + 66} y1={cy - 66} x2={352} y2={26} stroke={INK} />
      <T x={356} y={30} size={11} weight={800}>drum</T>
      <T x={10} y={306} size={11} fill={MUTED}>Air pushes the rod out. The slack adjuster twists the S-cam,</T>
      <T x={10} y={321} size={11} fill={MUTED}>and the cam spreads the shoes against the drum.</T>
    </Svg>
  );
}

// ── Glad hands ──────────────────────────────────────────────────────────────
function GladHand({ x, color, title, sub, lines }: { x: number; color: string; title: string; sub: string; lines: string[] }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M100 0 C100 30 100 40 100 62" stroke={color} strokeWidth="14" strokeLinecap="round" fill="none" />
      <rect x={66} y={58} width={68} height={56} rx={22} fill={color} />
      <rect x={128} y={74} width={30} height={24} rx={7} fill={color} />
      <circle cx={100} cy={86} r={17} fill="#222" />
      <circle cx={100} cy={86} r={9} fill="#555" />
      <T x={100} y={140} anchor="middle" size={14} weight={800} fill={color}>{title}</T>
      <T x={100} y={156} anchor="middle" size={11.5} weight={700}>{sub}</T>
      {lines.map((l, i) => (
        <T key={i} x={100} y={176 + i * 14} anchor="middle" size={11} fill={MUTED}>{l}</T>
      ))}
    </g>
  );
}

function GladHands() {
  return (
    <Svg h={240} label="Glad hands: red is the emergency or supply line, blue is the service or control line">
      <GladHand x={-10} color={BAD} title="Emergency line" sub="also called supply" lines={["Fills the trailer air tanks.", "Lose it and the trailer", "emergency brakes set."]} />
      <GladHand x={190} color={BLUE} title="Service line" sub="also called control" lines={["Carries the brake signal", "from the pedal or", "trailer hand valve."]} />
      <T x={200} y={234} anchor="middle" size={11} weight={700}>Press the seals together at 90°, then rotate to lock.</T>
    </Svg>
  );
}

// ── Fifth wheel ─────────────────────────────────────────────────────────────
function FifthWheel() {
  return (
    <Svg h={360} label="Fifth wheel coupling: no gap between the trailer apron and the fifth wheel, jaws locked around the kingpin shank, release handle locked with the safety latch in place">
      <T x={0} y={14} size={13} weight={800}>Side view: coupled right</T>
      <rect x={10} y={26} width={250} height={26} fill={MUTED} />
      <T x={135} y={44} anchor="middle" size={11} weight={700} fill="#fff">trailer apron (upper fifth wheel)</T>
      <path d="M50 52 H220 L210 70 H60 Z" fill={INK} />
      <rect x={127} y={52} width={16} height={22} fill={AMBER} />
      <rect x={121} y={74} width={28} height={9} rx={2} fill={AMBER} />
      <rect x={113} y={56} width={12} height={10} fill={BAD} />
      <rect x={145} y={56} width={12} height={10} fill={BAD} />
      <rect x={40} y={92} width={200} height={12} fill={ROAD} />
      <path d="M90 70 L80 92 M180 70 L190 92" stroke={ROAD} strokeWidth="6" />
      <T x={135} y={120} anchor="middle" size={10.5} fill={MUTED}>tractor frame</T>
      <line x1={262} y1={52} x2={284} y2={40} stroke={INK} />
      <T x={288} y={36} size={11} weight={800}>No gap</T>
      <T x={288} y={50} size={10.5} fill={MUTED}>apron sits flat</T>
      <line x1={158} y1={61} x2={284} y2={76} stroke={INK} />
      <T x={288} y={74} size={11} weight={800} fill={BAD}>Jaws on the shank</T>
      <T x={288} y={88} size={10.5} fill={MUTED}>not on the head</T>
      <line x1={150} y1={80} x2={284} y2={108} stroke={INK} />
      <T x={288} y={106} size={11} weight={800} fill={AMBER}>Kingpin head</T>
      <T x={288} y={120} size={10.5} fill={MUTED}>below the jaws</T>

      <T x={0} y={160} size={13} weight={800}>Top view: the lower fifth wheel</T>
      <circle cx={178} cy={255} r={70} fill={INK} />
      <path d="M156 326 L164 255 Q178 244 192 255 L200 326 Z" fill={CARD} />
      <circle cx={178} cy={255} r={9} fill={AMBER} />
      <path d="M162 247 a18 18 0 0 0 0 16 M194 247 a18 18 0 0 1 0 16" stroke={BAD} strokeWidth="6" fill="none" strokeLinecap="round" />
      <line x1={108} y1={238} x2={62} y2={238} stroke={AMBER} strokeWidth="6" strokeLinecap="round" />
      <rect x={76} y={228} width={12} height={20} rx={2} fill="none" stroke={GOOD} strokeWidth="3" />
      <T x={4} y={206} size={11} weight={800}>Release</T>
      <T x={4} y={220} size={11} weight={800}>handle</T>
      <T x={4} y={270} size={10.5} fill={GOOD} weight={700}>safety latch</T>
      <T x={4} y={284} size={10.5} fill={MUTED}>over the handle</T>
      <line x1={200} y1={318} x2={252} y2={318} stroke={INK} />
      <T x={256} y={316} size={11} weight={800}>Throat</T>
      <T x={256} y={330} size={10.5} fill={MUTED}>kingpin slides in here</T>
      <line x1={196} y1={255} x2={252} y2={255} stroke={INK} />
      <T x={256} y={253} size={11} weight={800} fill={BAD}>Locking jaws</T>
      <T x={256} y={267} size={10.5} fill={MUTED}>closed around the kingpin</T>
      <T x={256} y={196} size={11} weight={800}>Plate greased,</T>
      <T x={256} y={210} size={10.5} fill={MUTED}>tilted down toward the</T>
      <T x={256} y={224} size={10.5} fill={MUTED}>rear before coupling</T>
    </Svg>
  );
}

// ── Right turn ──────────────────────────────────────────────────────────────
function Intersection({ y }: { y: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x="0" y="22" width="400" height="76" fill={ROAD} />
      <rect x="248" y="0" width="76" height="160" fill={ROAD} />
      <line x1="0" y1="60" x2="248" y2="60" stroke={AMBER} strokeWidth="2.5" strokeDasharray="12 9" />
      <line x1="324" y1="60" x2="400" y2="60" stroke={AMBER} strokeWidth="2.5" strokeDasharray="12 9" />
      <line x1="286" y1="98" x2="286" y2="160" stroke={AMBER} strokeWidth="2.5" strokeDasharray="12 9" />
      <path d="M0 98 H240 Q248 98 248 106 V160" fill="none" stroke={MUTED} strokeWidth="4" />
    </g>
  );
}

function RightTurn() {
  return (
    <Svg h={370} label="Right turns: go straight into the intersection and turn wide as you finish, with the rear wheels cutting inside. Swinging left first leaves a gap that cars squeeze into on your right.">
      <T x={0} y={14} size={13} weight={800} fill={GOOD}>Right: turn wide as you finish</T>
      <Intersection y={18} />
      <path d="M10 98 H260 Q312 98 312 140 V178" fill="none" stroke={GOOD} strokeWidth="4" />
      <path d="M10 106 H218 Q246 110 254 150 L256 178" fill="none" stroke={GOOD} strokeWidth="3" strokeDasharray="6 5" />
      <Arrow x1={312} y1={160} x2={312} y2={178} color={GOOD} w={4} />
      <T x={10} y={56} size={11} fill="#fff" weight={700}>front wheels: solid · rear wheels: dashed</T>
      <T x={330} y={150} size={10.5} weight={700}>wide at</T>
      <T x={330} y={163} size={10.5} weight={700}>the end</T>
      <T x={130} y={142} size={10.5} fill={MUTED}>rear wheels cut in;</T>
      <T x={130} y={155} size={10.5} fill={MUTED}>keep them off the curb</T>

      <T x={0} y={204} size={13} weight={800} fill={BAD}>Wrong: swinging left first</T>
      <Intersection y={208} />
      <path d="M10 288 H140 Q180 288 200 254 Q214 250 240 250 Q300 250 300 300 V368" fill="none" stroke={BAD} strokeWidth="4" />
      <rect x={196} y={274} width={34} height={16} rx={4} fill={AMBER} />
      <T x={180} y={334} size={10.5} fill={MUTED} anchor="end">a car slips into the gap</T>
      <T x={180} y={347} size={10.5} fill={MUTED} anchor="end">you left on your right</T>
      <line x1={182} y1={334} x2={204} y2={292} stroke={MUTED} />
    </Svg>
  );
}

// ── Snub braking ────────────────────────────────────────────────────────────
function SnubBraking() {
  const y = (mph: number) => 190 - (mph - 30) * 9;
  const pts: [number, number, boolean][] = [];
  let x = 46;
  pts.push([x, y(37), false]);
  for (let i = 0; i < 3; i++) {
    x += 52;
    pts.push([x, y(40), false]);
    x += 26;
    pts.push([x, y(35), true]);
  }
  x += 52;
  pts.push([Math.min(x, 390), y(40), false]);
  return (
    <Svg h={226} label="Snub braking: let speed rise to the safe speed of 40 mph, brake for about 3 seconds down to 35, release, repeat">
      <line x1={40} y1={20} x2={40} y2={196} stroke={INK} strokeWidth="1.5" />
      <line x1={40} y1={196} x2={392} y2={196} stroke={INK} strokeWidth="1.5" />
      {[30, 35, 40, 45].map((m) => (
        <g key={m}>
          <T x={34} y={y(m) + 4} anchor="end" size={11}>{m}</T>
          <line x1={40} y1={y(m)} x2={392} y2={y(m)} stroke={LINE} strokeWidth="1" />
        </g>
      ))}
      <line x1={40} y1={y(40)} x2={392} y2={y(40)} stroke={SIGN} strokeWidth="2" strokeDasharray="6 4" />
      <line x1={40} y1={y(35)} x2={392} y2={y(35)} stroke={BAD} strokeWidth="2" strokeDasharray="6 4" />
      <T x={392} y={y(40) - 6} anchor="end" size={11} weight={800} fill={SIGN}>safe speed: 40 mph</T>
      <T x={392} y={y(35) + 16} anchor="end" size={11} weight={800} fill={BAD}>release at 35</T>
      {pts.slice(1).map(([x2, y2, braking], i) => {
        const [x1, y1] = pts[i];
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={braking ? BAD : INK} strokeWidth={braking ? 5 : 2.5} strokeLinecap="round" />;
      })}
      <T x={pts[2][0] - 2} y={y(33) + 2} anchor="middle" size={10.5} weight={800} fill={BAD}>brake ~3 sec</T>
      <T x={(pts[2][0] + pts[3][0]) / 2} y={y(42.5)} anchor="middle" size={10.5} fill={MUTED}>coast back up</T>
      <T x={8} y={14} size={11} weight={800}>mph</T>
      <T x={392} y={214} anchor="end" size={11} fill={MUTED}>time on the downgrade →</T>
    </Svg>
  );
}

// ── Hazard class placards ──────────────────────────────────────────────────
const PLACARDS: { n: string; name: string; sub?: string; top: string; bottom: string; ink: string; stripes?: "red" | "black" }[] = [
  { n: "1", name: "Explosives", top: "#f47b20", bottom: "#f47b20", ink: "#111" },
  { n: "2", name: "Gases", sub: "2.1 red · 2.2 green · 2.3 white", top: "#d7262e", bottom: "#d7262e", ink: "#fff" },
  { n: "3", name: "Flammable liquids", top: "#d7262e", bottom: "#d7262e", ink: "#fff" },
  { n: "4", name: "Flammable solids", sub: "4.1 shown; 4.2, 4.3 differ", top: "#fff", bottom: "#fff", ink: "#111", stripes: "red" },
  { n: "5", name: "Oxidizers", sub: "& organic peroxides", top: "#ffd200", bottom: "#ffd200", ink: "#111" },
  { n: "6", name: "Poison (toxic)", sub: "& infectious", top: "#fff", bottom: "#fff", ink: "#111" },
  { n: "7", name: "Radioactive", top: "#ffd200", bottom: "#fff", ink: "#111" },
  { n: "8", name: "Corrosives", top: "#fff", bottom: "#111", ink: "#fff" },
  { n: "9", name: "Miscellaneous", top: "#fff", bottom: "#fff", ink: "#111", stripes: "black" },
];

function Placards() {
  const d = 44;
  return (
    <Svg h={420} label="The nine hazard class placards">
      <defs>
        {PLACARDS.map((p, i) => {
          const cx = 66 + (i % 3) * 134, cy = 58 + Math.floor(i / 3) * 136;
          return (
            <clipPath key={p.n} id={`rr-placard-${p.n}`}>
              <path d={`M${cx} ${cy - d} L${cx + d} ${cy} L${cx} ${cy + d} L${cx - d} ${cy} Z`} />
            </clipPath>
          );
        })}
      </defs>
      {PLACARDS.map((p, i) => {
        const cx = 66 + (i % 3) * 134, cy = 58 + Math.floor(i / 3) * 136;
        const diamond = (k: number) => `M${cx} ${cy - k} L${cx + k} ${cy} L${cx} ${cy + k} L${cx - k} ${cy} Z`;
        return (
          <g key={p.n}>
            <g clipPath={`url(#rr-placard-${p.n})`}>
              <rect x={cx - d} y={cy - d} width={d * 2} height={d} fill={p.top} />
              <rect x={cx - d} y={cy} width={d * 2} height={d} fill={p.bottom} />
              {p.stripes === "red" && Array.from({ length: 7 }, (_, k) => <rect key={k} x={cx - d + k * 13} y={cy - d} width={6.5} height={d * 2} fill="#d7262e" />)}
              {p.stripes === "black" && Array.from({ length: 7 }, (_, k) => <rect key={k} x={cx - d + k * 13} y={cy - d} width={6.5} height={d} fill="#111" />)}
            </g>
            <path d={diamond(d)} fill="none" stroke="#999" strokeWidth="1" />
            <path d={diamond(d - 5)} fill="none" stroke={p.ink === "#fff" && p.bottom !== "#111" ? "#fff" : "#111"} strokeWidth="1.5" />
            <text x={cx} y={cy + d - 10} textAnchor="middle" fontSize="15" fontWeight="800" fill={p.ink}>{p.n}</text>
            <T x={cx} y={cy + d + 20} anchor="middle" size={12} weight={800}>{p.name}</T>
            {p.sub && <T x={cx} y={cy + d + 34} anchor="middle" size={10} fill={MUTED}>{p.sub}</T>}
          </g>
        );
      })}
    </Svg>
  );
}

const FIGURES: Record<FigureId, () => React.ReactElement> = {
  "stopping-distance": StoppingDistance,
  triangles: Triangles,
  "air-gauge": AirGauge,
  "air-system": AirSystem,
  "s-cam": SCam,
  "glad-hands": GladHands,
  "fifth-wheel": FifthWheel,
  "right-turn": RightTurn,
  "snub-braking": SnubBraking,
  placards: Placards,
};

export function Figure({ id }: { id: FigureId }) {
  const F = FIGURES[id];
  return F ? <F /> : null;
}

