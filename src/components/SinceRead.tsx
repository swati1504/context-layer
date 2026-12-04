"use client";
import { useEffect, useState } from "react";
import { getReadAt, log, markRead } from "@/lib/store";

type Item = { kind: "new" | "changed" | "unclear"; text: string; quote: string; source: { name: string; url: string } };
type Entry = { at: number; items: Item[] };
const LABEL = { new: "New", changed: "Changed", unclear: "Still unclear" } as const;
const day = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
// Link to the exact passage (same approach as claims elsewhere).
const frag = (u: string, q: string) => `${u.split("#")[0]}#:~:text=${encodeURIComponent(q.slice(0, 80)).replace(/-/g, "%2D")}`;

// Shown at the top of a story you have read before, when the story has developed since.
export default function SinceRead({ url }: { url: string }) {
  const [res, setRes] = useState<{ since: number; entries: Entry[] } | null>(null);
  useEffect(() => {
    let dead = false;
    const prev = getReadAt(url);
    const viaSaved = !!new URLSearchParams(window.location.search).get("s");
    markRead(url);
    fetch("/api/updates", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, since: prev, via: viaSaved ? "saved" : "" }) })
      .then((r) => r.json())
      .then((j) => { if (!dead && (prev || viaSaved) && j.count > 0) { setRes({ since: prev || Date.now(), entries: j.entries }); log("updates_shown", { url, n: j.count }); } })
      .catch(() => {});
    return () => { dead = true; };
  }, [url]);
  if (!res) return null;
  return (
    <section className="since" aria-label="What changed since you last read this">
      <h2>What changed since you last read this?</h2>
      <p className="fine" style={{ margin: "0 0 10px" }}>You last opened this story on {day(res.since)}.</p>
      {res.entries.map((e) => (
        <div key={e.at}>
          <ul>
            {e.items.map((it, i) => (
              <li key={i}>
                <b className={"k-" + it.kind}>{LABEL[it.kind]}</b> {it.text}
                <a className="tag-from" href={frag(it.source.url, it.quote)} target="_blank" rel="noopener noreferrer" title={`Read in ${it.source.name}`} onClick={() => log("updates_open", { url })}>{it.source.name}</a>
              </li>
            ))}
          </ul>
          <p className="fine" style={{ margin: "0 0 4px" }}>Found {day(e.at)}. Every line is checked against the passage it links to.</p>
        </div>
      ))}
    </section>
  );
}
