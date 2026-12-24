export type Mode = "home" | "bad";

/** In the video's own pixels. */
export type Box = { x: number; y: number; w: number; h: number };

/** One person's face at one moment. */
export type Sample = {
  t: number;
  face: Box;
  /** The middle of the lips, how wide they are in pixels, and how far the head is tilted, in radians. */
  mouth: { x: number; y: number; w: number; tilt: number };
  /** Gap between the lips, as a share of the face's height. */
  open: number;
  /** Lip width against the distance between the eyes. */
  wide: number;
  /** 0 to 1: lips pushed forward or rounded, as in "oo". */
  round: number;
  /** 0 to 1: lower lip tucked in, as in "f". */
  tuck: number;
  /** 0 looking straight at the camera, 1 fully side-on. */
  turned: number;
};

export type Track = { id: number; samples: Sample[] };

export type Shape = "closed" | "tuck" | "round" | "wide" | "open" | "half";
export type Beat = { shape: Shape; start: number; end: number };

/** Someone found in the video, with everything they seem to say in it. */
export type Person = {
  id: number;
  name: string;
  on: boolean;
  /** A picture of their face, as a data URL. */
  face: string;
  samples: Sample[];
  /** How wide their mouth is in the picture, typically, in pixels. */
  mouthPx: number;
  /** The average of their samples. Past about a three-quarter view a single one reads 1, so it's the average that tells. */
  turned: number;
};

/**
 * Someone who's in several shots is found again in each one. Giving them the same
 * name makes them one person: this says who each of them is, as the id of the first.
 */
export function sameNames(people: Pick<Person, "id" | "name">[]): Map<number, number> {
  const first = new Map<string, number>();
  return new Map(people.map((p) => {
    const name = p.name.trim().toLowerCase();
    if (!name) return [p.id, p.id];
    if (!first.has(name)) first.set(name, p.id);
    return [p.id, first.get(name)!];
  }));
}

/** One stretch of one person talking. */
export type Line = { id: number; person: number; start: number; end: number; beats: Beat[] };

export type Sure = "clear" | "likely" | "guess";
export type Reading = {
  text: string;
  sure: Sure;
  /** 0 to 1: how well the words match the mouth shapes that were measured, or null if that can't be told. */
  fit: number | null;
};

/** What came back for a line. */
export type Read = {
  state: "waiting" | "done" | "silent" | "failed";
  readings: Reading[];
  pick: number;
  /** The person's own wording, once they've typed one. */
  own: string | null;
};

export type Reads = Record<number, Read>;

export const textOf = (read: Read | undefined): string =>
  read?.state === "done" ? (read.own ?? read.readings[read.pick]?.text ?? "").trim() : (read?.own ?? "").trim();
