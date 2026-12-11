import Link from "next/link";
import { btn } from "@cdl/components/ui";

export default function RigReadyNotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="mx-auto inline-block rounded-lg border-4 border-white bg-[#f2b705] px-4 py-3 text-center font-extrabold uppercase leading-tight text-[#1c1f22] shadow-[0_0_0_3px_#f2b705]">
        Road
        <br />
        closed
      </div>
      <h1 className="mt-6 text-2xl font-extrabold">That page took a wrong turn.</h1>
      <p className="mt-2 text-muted">It doesn&apos;t exist, or it moved.</p>
      <Link href="/cdl" className={`${btn.primary} mt-6`}>
        Back to Rig Ready
      </Link>
    </div>
  );
}
