"use client";
import { log, prettyName, toggleFollow, useFollows } from "@/lib/store";

// Companies and topics from this story. Tap one to follow it; its stories collect under Following on the feed.
export default function FollowChips({ tags }: { tags: string[] }) {
  const follows = useFollows();
  const list = [...new Set(tags.map((t) => t.trim()).filter(Boolean))].slice(0, 5);
  if (!list.length) return null;
  const on = (t: string) => follows.some((f) => f.toLowerCase() === t.toLowerCase());
  return (
    <div className="followrow" role="group" aria-label="Follow companies and topics from this story">
      <span className="fine">Follow:</span>
      {list.map((t) => (
        <button key={t} type="button" className="chip" aria-pressed={on(t)} onClick={() => { const v = toggleFollow(t); log("follow", { name: t, on: v }); }}>
          {on(t) ? "✓ " : "+ "}{prettyName(t)}
        </button>
      ))}
    </div>
  );
}
