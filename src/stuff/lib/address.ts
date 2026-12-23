"use client";

import { useSearchParams } from "next/navigation";

const NONE = new URLSearchParams();

/** The address's search params. Next can't promise them in a repo that also has a pages folder. */
export function useAddress(): Pick<URLSearchParams, "get" | "toString"> {
  return useSearchParams() ?? NONE;
}
