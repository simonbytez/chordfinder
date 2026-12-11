import { ClipboardCheck, Lightbulb, Sparkles, TriangleAlert } from "lucide-react";
import type { Block } from "@cdl/content/types";
import { Figure } from "./figures";
import { InlineCheck } from "./InlineCheck";
import { Rich } from "./Rich";

const CALLOUTS = {
  tip: { Icon: Lightbulb, label: "Tip", box: "border-sign/30 bg-sign-soft", head: "text-sign" },
  warning: { Icon: TriangleAlert, label: "Careful", box: "border-bad/30 bg-bad-soft", head: "text-bad" },
  remember: { Icon: Sparkles, label: "Remember", box: "border-amber/50 bg-amber-soft", head: "text-ink" },
  test: { Icon: ClipboardCheck, label: "On the test", box: "border-blue/30 bg-blue-soft", head: "text-blue" },
} as const;

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return (
        <p className="my-4 text-[1.06rem] leading-[1.75]">
          <Rich text={block.text} />
        </p>
      );
    case "h":
      return (
        <h2 className="mt-10 mb-3 text-[1.35rem] font-extrabold leading-tight tracking-tight">
          <Rich text={block.text} />
        </h2>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className={`my-4 space-y-2 pl-1 text-[1.04rem] leading-relaxed ${block.ordered ? "list-none [counter-reset:li]" : ""}`}>
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3">
              {block.ordered ? (
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-road font-mono text-xs font-bold text-white">{i + 1}</span>
              ) : (
                <span className="mt-[0.6rem] h-2 w-2 shrink-0 rotate-45 bg-amber" aria-hidden />
              )}
              <span>
                <Rich text={item} />
              </span>
            </li>
          ))}
        </Tag>
      );
    }
    case "steps":
      return (
        <ol className="my-6 border-l-[3px] border-dashed border-amber pl-0">
          {block.items.map((s, i) => (
            <li key={i} className="relative pb-5 pl-8 last:pb-0">
              <span className="absolute -left-[15px] top-0 grid h-7 w-7 place-items-center rounded-full border-[3px] border-paper bg-sign font-mono text-xs font-bold text-white">
                {i + 1}
              </span>
              <p className="font-extrabold leading-snug">
                <Rich text={s.title} />
              </p>
              <p className="mt-1 text-[1rem] leading-relaxed text-ink/85">
                <Rich text={s.text} />
              </p>
            </li>
          ))}
        </ol>
      );
    case "numbers":
      return (
        <div className={`my-6 grid gap-3 ${block.items.length === 1 ? "" : block.items.length === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"}`}>
          {block.items.map((n, i) => (
            <div key={i} className={`rounded-xl border-2 border-white/80 bg-sign p-3.5 text-white shadow-[0_0_0_2px_var(--sign)] sm:p-4 ${block.items.length === 3 && i === 2 ? "col-span-2 sm:col-span-1" : ""}`}>
              <div className="font-mono text-xl font-bold leading-tight tracking-tight sm:text-2xl">{n.value}</div>
              <div className="mt-1 text-sm font-semibold leading-snug text-white/85">
                <Rich text={n.label} />
              </div>
            </div>
          ))}
        </div>
      );
    case "callout": {
      const c = CALLOUTS[block.tone];
      return (
        <aside className={`my-6 rounded-xl border-2 p-4 ${c.box}`}>
          <div className={`mb-1.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest ${c.head}`}>
            <c.Icon className="h-4 w-4" aria-hidden />
            {block.title ? <Rich text={block.title} /> : c.label}
          </div>
          <p className="text-[1rem] leading-relaxed">
            <Rich text={block.text} />
          </p>
        </aside>
      );
    }
    case "table":
      return (
        <div className="my-6 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[28rem] border-collapse text-left text-[0.95rem]">
            <thead>
              <tr className="bg-road text-white">
                {block.head.map((h, i) => (
                  <th key={i} className="px-3.5 py-2.5 text-xs font-extrabold uppercase tracking-wider">
                    <Rich text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i} className="border-t border-line odd:bg-card even:bg-paper">
                  {r.map((cell, j) => (
                    <td key={j} className={`px-3.5 py-2.5 align-top leading-snug ${j === 0 ? "font-bold" : ""}`}>
                      <Rich text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "check":
      return <InlineCheck question={block.question} />;
    case "figure":
      return (
        <figure className="my-8">
          <div className="overflow-hidden rounded-2xl border border-line bg-card p-3 sm:p-5">
            <Figure id={block.figure} />
          </div>
          {block.caption && (
            <figcaption className="mt-2 px-1 text-sm leading-snug text-muted">
              <Rich text={block.caption} />
            </figcaption>
          )}
        </figure>
      );
  }
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </>
  );
}
