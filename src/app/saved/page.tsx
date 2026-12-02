"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SyncBox from "@/components/SyncBox";
import StoryImage from "@/components/StoryImage";
import { copyShare, readSince, removeFav, restoreFav, useFavs, type Fav } from "@/lib/store";

export default function Saved() {
  const favs = useFavs();
  const [undo, setUndo] = useState<Fav | null>(null);
  const [msg, setMsg] = useState("");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [latest, setLatest] = useState<Record<string, { kind: string; text: string; at: number }>>({});
  const key = favs.map((f) => f.url).join("|");
  useEffect(() => {
    if (!favs.length) return;
    fetch("/api/updates", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: favs.map((f) => ({ url: f.url, since: readSince(f) })) }) })
      .then((r) => r.json()).then((j) => { setCounts(j.counts ?? {}); setLatest(j.latest ?? {}); }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const updated = favs.filter((f) => (counts[f.url] ?? 0) > 0);
  const ordered = [...updated, ...favs.filter((f) => !((counts[f.url] ?? 0) > 0))];
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function remove(f: Fav) {
    removeFav(f.url);
    setUndo(f);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setUndo(null), 6000);
  }
  return (
    <main className="narrow">
      <h1 className="page-title">Saved</h1>
      <p className="lede">Saving a story also tracks it. Whenever you come back, you see what changed since you last read it. Saved stories stay in this browser, or on all your devices with a sync code.</p>
      {updated.length > 0 && <p className="watch"><b>{updated.length === 1 ? "1 saved story has" : `${updated.length} saved stories have`} new developments since you last read.</b> They are listed first.</p>}
      <div>
        {favs.length === 0 && <p className="empty">Nothing saved yet. Open a story on the <Link href="/">feed</Link> and choose Save.</p>}
        {ordered.map((f) => (
          <article className="srow savedrow" key={f.url}>
            <div className="saved-img"><StoryImage size="thumb" seed={f.url} text={f.title + " " + (f.card?.v === 2 ? f.card.summary.text : "")} credit={false} /></div>
            <div>
            <div className="meta"><span>{f.source}</span><span className="dot">·</span><span>Saved {new Date(f.savedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></div>
            <h3>{f.card?.v === 2 ? f.card.headline : f.title}{(counts[f.url] ?? 0) > 0 && <span className="updbadge">Updated</span>}</h3>
            {latest[f.url] ? <p className="whatsnew"><b>{{ new: "New", changed: "Changed", unclear: "Still unclear" }[latest[f.url].kind] ?? "New"}:</b> {latest[f.url].text} <span className="fine">Found {new Date(latest[f.url].at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}.</span></p> : f.card?.v === 2 && <p>{f.card.summary.text}</p>}
            <div className="actions">
              <Link className="ghost" style={{ textDecoration: "none" }} href={`/story?u=${encodeURIComponent(f.url)}`} aria-label={`Open story: ${f.title}`}>Open story</Link>
              <button className="quiet" onClick={async () => { setMsg((await copyShare(f.url)) ? "Link copied" : "Could not copy"); setTimeout(() => setMsg(""), 2200); }} aria-label={`Share: ${f.title}`}>Share</button>
              <button className="quiet" onClick={() => remove(f)} aria-label={`Remove from Saved: ${f.title}`}>Remove from Saved</button>
            </div>
            </div>
          </article>
        ))}
      </div>
      <SyncBox />
      {(undo || msg) && (
        <div className="toast" role="status">
          {msg || "Removed from Saved."}
          {undo && !msg && <button onClick={() => { restoreFav(undo); setUndo(null); }}>Undo</button>}
        </div>
      )}
    </main>
  );
}
