/** The starting categories. People can type their own, which work the same way. */
export const CATEGORIES = [
  "Electronics",
  "Kitchen",
  "Appliances",
  "Furniture",
  "Tools",
  "Garden",
  "Clothing",
  "Jewelry & watches",
  "Books & media",
  "Music gear",
  "Games & toys",
  "Sports & outdoors",
  "Collectibles",
  "Art & decor",
  "Vehicles & parts",
  "Office",
  "Other",
] as const;

export const CONDITIONS = [
  ["new", "New"],
  ["like-new", "Like new"],
  ["good", "Good"],
  ["fair", "Fair"],
  ["poor", "Poor"],
] as const;

export const STATUSES = [
  ["have", "Have it"],
  ["lent", "Lent out"],
  ["selling", "For sale"],
  ["sold", "Sold"],
  ["gone", "Gone"],
] as const;

export const conditionLabel = (c: string) => CONDITIONS.find(([id]) => id === c)?.[1] ?? "";
export const statusLabel = (s: string) => STATUSES.find(([id]) => id === s)?.[1] ?? "";
