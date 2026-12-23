// Reads a typed list without any AI. One thing per line:
//   3x Lodge skillet $20 @Kitchen > Drawer #cast-iron
import { readMoney } from "./money";
import { newId } from "./items";
import type { Draft } from "./types";

export function blankDraft(): Draft {
  return {
    key: newId(), name: "", category: "", brand: "", model: "", serial: "", about: "", condition: "", qty: 1, tags: [], place: "",
    paid: null, boughtOn: "", boughtFrom: "", low: 0, mid: 0, high: 0, replace: null, confidence: "low", why: "", tip: "", box: null,
  };
}

export function readLine(line: string): Draft | null {
  const draft = blankDraft();
  // List bullets, numbering and checkboxes
  let s = line.trim().replace(/^(?:[-*•–]\s+|\d+[.)]\s+|\[[ x]?\]\s*)+/i, "");

  s = s.replace(/(?:^|\s)#([\p{L}\p{N}_-]+)/gu, (_, tag: string) => {
    draft.tags.push(tag.toLowerCase());
    return " ";
  });
  // A place runs to the end of the line, or to whatever comes next
  s = s.replace(/(?:^|\s)@([^@$£€]+?)(?=\s*(?:[$£€]|$))/u, (_, place: string) => {
    draft.place = place.trim().replace(/[,;]$/, "");
    return " ";
  });
  s = s.replace(/[$£€]\s?\d[\d.,]*|\d[\d.,]*\s?[£€$]/u, (amount) => {
    draft.mid = draft.low = draft.high = readMoney(amount.replace(/[.,]$/, "")) ?? 0;
    return " ";
  });
  s = s.replace(/^(\d{1,4})\s*[x×]\s+|\s*[x×]\s?(\d{1,4})\s*$|\s*\((\d{1,4})\)\s*$/iu, (_, a, b, c) => {
    draft.qty = Math.max(1, Number(a ?? b ?? c));
    return " ";
  });
  draft.name = s.replace(/\s+/g, " ").replace(/^[\s,;–-]+|[\s,;:–-]+$/g, "");
  return draft.name ? draft : null;
}

export const readList = (text: string): Draft[] => text.split(/\r?\n/).flatMap((l) => readLine(l) ?? []);
