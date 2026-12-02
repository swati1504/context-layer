"use client";
import { useState } from "react";
import { log } from "@/lib/store";

// A tiny live sample of the core idea: tap an underlined word and it is explained in plain language.
const TERMS = {
  moe: { word: "mixture of experts", plain: "An AI built from many small specialists, so only the ones a question needs do the work. That makes it faster and cheaper to run." },
  ipo: { word: "initial public offering", plain: "The first time a company sells shares to the public on a stock exchange. After it, anyone can buy a piece of the company." },
} as const;

export default function TryDemo() {
  const [open, setOpen] = useState<keyof typeof TERMS | null>(null);
  const tap = (k: keyof typeof TERMS) => { setOpen(open === k ? null : k); if (open !== k) log("demo_term", { term: k }); };
  const Term = ({ k }: { k: keyof typeof TERMS }) => (
    <button type="button" className="dterm" aria-expanded={open === k} onClick={() => tap(k)}>{TERMS[k].word}</button>
  );
  return (
    <div className="trydemo" aria-label="Try it: tap an underlined phrase">
      <p className="trylabel">See how it reads. Tap an underlined phrase.</p>
      <p className="trytext">The startup says its new model uses a <Term k="moe" /> design, and that it plans an <Term k="ipo" /> next year.</p>
      {open && <p className="tryplain" role="status"><b>In plain words:</b> {TERMS[open].plain}</p>}
    </div>
  );
}
