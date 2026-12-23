"use client";

import { Printer } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { useAddress } from "@stuff/lib/address";
import { placeName } from "@stuff/lib/items";
import { useStuff } from "@stuff/lib/store";
import { usePlacePaths } from "./PlaceInput";
import { PageTitle, Segments } from "./ui";

// Print gets the full grid even from a phone
const SIZES = { small: "sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3", medium: "sm:grid-cols-2 print:grid-cols-2", large: "" };
type Size = keyof typeof SIZES;

export function LabelsPage() {
  const { places } = useStuff();
  const only = useAddress().get("place");
  const paths = usePlacePaths();
  const [size, setSize] = useState<Size>("small");
  const [off, setOff] = useState<Set<string>>(() => new Set(only && places.get(only) ? paths.filter((p) => p.id !== only).map((p) => p.id) : []));
  const shown = paths.filter((p) => !off.has(p.id));

  const toggle = (id: string) => {
    const next = new Set(off);
    if (!next.delete(id)) next.add(id);
    setOff(next);
  };

  return <>
    <div className="no-print">
      <PageTitle title="Labels" side={<button type="button" className="btn btn-main" disabled={!shown.length} onClick={() => window.print()}><Printer className="size-4.5" />Print</button>}>
        Stick one on each box or shelf. Scanning it with your phone’s camera opens what’s in there.
      </PageTitle>
      {paths.length === 0 ? <p>Add some places first, then come back for their labels.</p> : (
        <div className="mb-6 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Segments label="Size" value={size} onChange={setSize} options={[["small", "Small"], ["medium", "Medium"], ["large", "Large"]]} />
            <button type="button" className="btn btn-quiet btn-small" onClick={() => setOff(new Set(shown.length ? paths.map((p) => p.id) : []))}>{shown.length ? "Select none" : "Select all"}</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {paths.map((p) => (
              <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-sm font-semibold has-checked:border-wing has-checked:bg-wing-soft">
                <input type="checkbox" className="accent-wing" checked={!off.has(p.id)} onChange={() => toggle(p.id)} />{p.path}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
    <ul className={`grid grid-cols-1 gap-3 ${SIZES[size]}`}>
      {shown.map((p) => <Label key={p.id} id={p.id} name={places.get(p.id)?.name ?? ""} inside={placeName(places, places.get(p.id)?.parentId ?? "")} note={places.get(p.id)?.note ?? ""} size={size} />)}
    </ul>
  </>;
}

function Label({ id, name, inside, note, size }: { id: string; name: string; inside: string; note: string; size: Size }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let gone = false;
    void QRCode.toString(`${window.location.origin}/stuff?place=${id}`, { type: "svg", margin: 0, errorCorrectionLevel: "M" }).then((s) => { if (!gone) setSvg(s); });
    return () => { gone = true; };
  }, [id]);
  // Black on white whatever the theme: it's for paper, and for cameras
  return (
    <li className={`flex break-inside-avoid items-center gap-4 rounded-xl border border-neutral-300 bg-white text-black ${size === "large" ? "p-8" : "p-4"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn here, not fetched */}
      {svg && <img src={`data:image/svg+xml,${encodeURIComponent(svg)}`} alt={`QR code for ${name}`} className={{ small: "size-20", medium: "size-28", large: "size-56" }[size]} />}
      <span className="min-w-0">
        <span className={`block font-display leading-tight font-bold break-words ${{ small: "text-lg", medium: "text-2xl", large: "text-6xl" }[size]}`}>{name}</span>
        {inside && <span className={`block text-neutral-600 ${size === "large" ? "mt-2 text-2xl" : "text-sm"}`}>{inside}</span>}
        {note && <span className={`block text-neutral-600 ${size === "large" ? "mt-2 text-xl" : "text-sm"}`}>{note}</span>}
      </span>
    </li>
  );
}
