// The shape of everything Rig Ready teaches. Module files in ./modules export
// one `Module` each; ./index.ts collects them.
//
// Text fields accept two bits of inline formatting: **bold** and *italic*.

/** Built-in diagrams a lesson can drop in with a `figure` block. */
export type FigureId =
  | "stopping-distance" // perception + reaction + brake lag + braking distance bars at 55 mph
  | "triangles" // where to put the three warning triangles, two-lane road and divided highway
  | "air-gauge" // an air pressure gauge with 20–45 / 60 / 100 / 125 / 150 psi marked
  | "air-system" // compressor → governor → tanks → foot valve → brake chambers
  | "s-cam" // S-cam drum brake: brake chamber, push rod, slack adjuster, S-cam, shoes, drum
  | "glad-hands" // red emergency (supply) line and blue service (control) line glad hands
  | "fifth-wheel" // fifth wheel, kingpin, locking jaws, release handle, no gap
  | "right-turn" // correct right turn (swing wide as you finish) vs. the wrong "jughandle", with off-tracking
  | "snub-braking" // speed saw-tooth between the safe speed and 5 mph under it on a downgrade
  | "placards"; // the nine hazard-class placard diamonds

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string } // subheading inside a lesson
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "steps"; items: { title: string; text: string }[] } // a numbered procedure
  | { type: "numbers"; items: { value: string; label: string }[] } // 1–4 big "key number" tiles
  | { type: "callout"; tone: "tip" | "warning" | "remember" | "test"; title?: string; text: string }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "check"; question: Question } // an inline "check yourself" question
  | { type: "figure"; figure: FigureId; caption?: string };

export type Question = {
  /** Unique across the whole app: "<module-prefix>-<n>", e.g. "ab-12". */
  id: string;
  q: string;
  /** 3 or 4 choices. */
  choices: string[];
  /** Index of the correct choice. */
  answer: number;
  /** Shown after answering. Teach the reason, don't just restate the answer. */
  why: string;
  /** Slug of the lesson in this module that teaches it. */
  lesson: string;
  /** True when choices must stay in order (e.g. a last choice of "All of the above"). */
  fixed?: boolean;
};

export type Card = { front: string; back: string };

export type Lesson = {
  slug: string;
  title: string;
  /** Rough reading time. */
  minutes: number;
  /** One sentence, shown on the lesson list. */
  summary: string;
  blocks: Block[];
};

export type ExamId = "general" | "air-brakes" | "combination" | "tanker" | "doubles" | "hazmat";

export type Module = {
  slug: string;
  title: string;
  /** Two or three words for tight spots (nav, chips). */
  short: string;
  /** One or two sentences on the module card. */
  blurb: string;
  /** Which official knowledge test these questions prepare for, if any. */
  exam?: ExamId;
  lessons: Lesson[];
  questions: Question[];
  cards: Card[];
};
