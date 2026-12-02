"use client";
import { log, prettyName, toggleFollow, useFollows } from "@/lib/store";

// A story's tags. Each one is a button: tap to follow that company or topic (tap again to unfollow).
export default function TagFollow({ tags, max = 3 }: { tags: string[]; max?: number }) {
  const follows = useFollows();
  const list = [...new Set(tags.map((t) => t.trim()).filter(Boolean))].slice(0, max);
  if (!list.length) return null;
  const on = (t: string) => follows.some((f) => f.toLowerCase() === t.toLowerCase());
  return (
    <div className="tagrow" role="group" aria-label="Tap a topic to follow it">
      {list.map((t) => (
        <button key={t} type="button" className="tagbtn" aria-pressed={on(t)} title={on(t) ? "Following. Tap to unfollow." : "Tap to follow"} onClick={() => { const v = toggleFollow(t); log("follow", { name: t, on: v }); }}>
          <span aria-hidden="true">{on(t) ? "✓" : "+"}</span> {prettyName(t)}
        </button>
      ))}
    </div>
  );
}
