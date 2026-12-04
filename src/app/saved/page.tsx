"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import TagFollow from "@/components/TagFollow";
import AccountBox from "@/components/AccountBox";
import StoryImage from "@/components/StoryImage";
import { copyShare, getFavs, readSince, removeFav, restoreFav, useFavs, type Fav } from "@/lib/store";

export default function Saved() {
  const favs = useFavs();
  const [undo, setUndo] = useState<Fav | null>(null);
  const [msg, setMsg] = useState("");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [latest, setLatest] = useState<Record<string, { kind: string; text: string; at: number }>>({});
  useEffect(() => {
    // Demo only: pre-save the Huang story so Saved looks the same on any device.
    if (sessionStorage.getItem("cl_demo_saved")) return;
    sessionStorage.setItem("cl_demo_saved", "1");
    fetch("/api/demo-saved").then((r) => r.json()).then((j) => { if (j.fav && !getFavs().some((x) => x.url === j.fav.url)) restoreFav(j.fav); }).catch(() => {});
  }, []);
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
      <p className="lede">Saving a story also tracks it. Whenever you come back, you see what changed since you last read it.</p>
      {updated.length > 0 && <p className="watch"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg><span><b>{updated.length === 1 ? "1 saved story has" : `${updated.length} saved stories have`} new developments since you last read.</b> They are listed first.</span></p>}
      <div>
        {favs.length === 0 && <p className="empty">Nothing saved yet. Open a story on the <Link href="/">feed</Link> and choose Save.</p>}
        {ordered.map((f) => (
          <article className={"scard" + ((counts[f.url] ?? 0) > 0 ? " updated" : "")} key={f.url}>
            <div className="saved-img"><StoryImage size="thumb" seed={f.url} text={f.title + " " + (f.card?.v === 2 ? f.card.summary.text : "")} credit={false} /></div>
            <div>
            <div className="meta"><span>{f.source}</span><span className="dot">·</span><span>Saved {new Date(f.savedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></div>
            <h3>{f.card?.v === 2 ? f.card.headline : f.title}{(counts[f.url] ?? 0) > 0 && <span className="updbadge">Updated</span>}</h3>
            {latest[f.url] ? <p className="whatsnew"><b>{{ new: "New", changed: "Changed", unclear: "Still unclear" }[latest[f.url].kind] ?? "New"}:</b> {latest[f.url].text} <span className="fine">Found {new Date(latest[f.url].at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}.</span></p> : f.card?.v === 2 && <p>{f.card.summary.text}</p>}
            {f.card?.v === 2 && <TagFollow tags={f.card.tags ?? []} />}
            <div className="actions">
              <Link className="ghost" style={{ textDecoration: "none" }} href={`/story?u=${encodeURIComponent(f.url)}&s=1`} aria-label={`Open story: ${f.title}`}>Open story</Link>
              <button className="quiet" onClick={async () => { setMsg((await copyShare(f.url)) ? "Link copied" : "Could not copy"); setTimeout(() => setMsg(""), 2200); }} aria-label={`Share: ${f.title}`}>Share</button>
              <button className="quiet" onClick={() => remove(f)} aria-label={`Remove from Saved: ${f.title}`}>Remove from Saved</button>
            </div>
            </div>
          </article>
        ))}
      </div>
      <AccountBox />
      {(undo || msg) && (
        <div className="toast" role="status">
          {msg || "Removed from Saved."}
          {undo && !msg && <button onClick={() => { restoreFav(undo); setUndo(null); }}>Undo</button>}
        </div>
      )}
    </main>
  );
}
