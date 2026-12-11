"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import type { Question } from "@cdl/content/types";
import { recordAnswer } from "@cdl/lib/progress";
import { Rich } from "./Rich";

const LETTERS = "ABCD";

/** A single question dropped into a lesson. Answer it and the explanation opens. */
export function InlineCheck({ question }: { question: Question }) {
  const [pick, setPick] = useState<number | null>(null);
  const done = pick !== null;
  const right = pick === question.answer;

  function choose(i: number) {
    if (done) return;
    setPick(i);
    recordAnswer(question.id, i === question.answer);
  }

  return (
    <div className="my-8 overflow-hidden rounded-2xl border-2 border-blue/30 bg-blue-soft">
      <div className="flex items-center gap-2 border-b border-blue/20 px-5 py-2.5 text-xs font-extrabold uppercase tracking-widest text-blue">
        <span className="grid h-5 w-5 place-items-center rounded-full bg-blue text-[0.7rem] text-white">?</span>
        Check yourself
      </div>
      <div className="p-5">
        <p className="mb-4 text-[1.05rem] font-bold leading-snug">
          <Rich text={question.q} />
        </p>
        <div className="grid gap-2">
          {question.choices.map((c, i) => {
            const state = !done ? "idle" : i === question.answer ? "right" : i === pick ? "wrong" : "dim";
            return (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                disabled={done}
                data-state={state}
                className="flex items-start gap-3 rounded-xl border-2 border-line bg-card px-4 py-3 text-left text-[0.95rem] leading-snug transition enabled:hover:border-blue/60 data-[state=dim]:opacity-55 data-[state=right]:border-good data-[state=right]:bg-good-soft data-[state=wrong]:border-bad data-[state=wrong]:bg-bad-soft"
              >
                <span className="mt-px grid h-6 w-6 shrink-0 place-items-center rounded-md bg-paper font-mono text-xs font-bold">
                  {state === "right" ? <Check className="h-4 w-4 text-good" /> : state === "wrong" ? <X className="h-4 w-4 text-bad" /> : LETTERS[i]}
                </span>
                <span>
                  <Rich text={c} />
                </span>
              </button>
            );
          })}
        </div>
        {done && (
          <div className="animate-rise mt-4 rounded-xl bg-card p-4 text-[0.95rem] leading-relaxed">
            <span className={`mr-1 font-extrabold ${right ? "text-good" : "text-bad"}`}>{right ? "Right." : "Not quite."}</span>
            <Rich text={question.why} />
          </div>
        )}
      </div>
    </div>
  );
}
