"use client";

import { Printer } from "lucide-react";
import { btn } from "./ui";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={btn.primary}>
      <Printer className="h-5 w-5" /> Print
    </button>
  );
}
