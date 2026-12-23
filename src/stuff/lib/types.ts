export type Condition = "" | "new" | "like-new" | "good" | "fair" | "poor";
export type Status = "have" | "lent" | "selling" | "sold" | "gone";
export type Confidence = "low" | "medium" | "high";

/** Something for sale (or sold) that a price was judged against. */
export type Comp = { title: string; price: number; where: string; url: string; kind: "sold" | "asking" | "new" };
export type Source = { title: string; url: string };

/** What one of a thing was worth on a given day. Amounts are each, not times the quantity. */
export type Valuation = {
  at: number;
  low: number;
  mid: number;
  high: number;
  /** Cost to buy it again new, or null if nobody has said. */
  replace: number | null;
  by: "you" | "ai" | "web";
  /** Which AI, as shown to people: "Claude Opus 5.6". */
  ai?: string;
  confidence?: Confidence;
  why?: string;
  comps?: Comp[];
  sources?: Source[];
};

export type Item = {
  id: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  serial: string;
  about: string;
  notes: string;
  condition: Condition;
  qty: number;
  placeId: string;
  tags: string[];
  /** Photo ids. The first is the cover. */
  photos: string[];
  paid: number | null;
  boughtOn: string; // yyyy-mm-dd, or ""
  boughtFrom: string;
  warrantyUntil: string; // yyyy-mm-dd, or ""
  /** Oldest first. */
  values: Valuation[];
  status: Status;
  lentTo: string;
  lentOn: string;
  dueBack: string;
  soldFor: number | null;
  soldOn: string;
  fav: boolean;
  createdAt: number;
  updatedAt: number;
  /** In the trash since. It can be brought back until it's purged. */
  deletedAt?: number;
  /** Emptied from the trash: only the id is left, so other devices drop it too. */
  purged?: boolean;
};

export type Place = {
  id: string;
  name: string;
  /** The place it's inside, or "". */
  parentId: string;
  note: string;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
};

export type ProviderId = "claude" | "openai" | "gemini";

export type SettingValues = {
  ai: ProviderId;
  "model.claude": string;
  "model.openai": string;
  "model.gemini": string;
  "key.claude": string;
  "key.openai": string;
  "key.gemini": string;
  /** Whether the API keys go to Google Drive with everything else. */
  syncKeys: boolean;
  country: string;
};
export type SettingKey = keyof SettingValues;
/** Each setting carries when it changed, so two devices can merge theirs one by one. */
export type Settings = { [K in SettingKey]?: { v: SettingValues[K]; at: number } };

/** A photo on this device. A thumbnail can arrive from Drive before the full picture. */
export type PhotoRecord = {
  id: string;
  full: Blob | null;
  thumb: Blob | null;
  at: number;
  /** Whether Drive has it. */
  saved: boolean;
};

/** What the AI (or the plain-text reader) makes of a thing before it's saved. */
export type Draft = {
  key: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  serial: string;
  about: string;
  condition: Condition;
  qty: number;
  tags: string[];
  place: string;
  paid: number | null;
  boughtOn: string;
  boughtFrom: string;
  low: number;
  mid: number;
  high: number;
  replace: number | null;
  confidence: Confidence;
  why: string;
  /** What to photograph or look up for a better price. */
  tip: string;
  /** Where it is in the photo: left, top, right, bottom, each 0 to 1. */
  box: [number, number, number, number] | null;
};
