"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import StoryImage from "@/components/StoryImage";
import { followHit, log, readSince, useFavs, useFollows, warmStory } from "@/lib/store";

type Item = { title: string; url: string; source: string; teaser: string; published: string; topics: string[]; card: { headline?: string; tags?: string[]; summary?: { text: string } } | null };
const when = (iso: string) => { const t = +new Date(iso); if (!t) return ""; const h = Math.round((Date.now() - t) / 36e5); return h < 1 ? "Just now" : h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`; };

export default function Digest() {
  const follows = useFollows();
  const favs = useFavs();
  const [items, setItems] = useState<Item[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => { log("digest_view"); fetch("/api/feed").then((r) => r.json()).then((j) => setItems(j.items ?? [])).catch(() => setItems([])); }, []);
  const key = favs.map((f) => f.url).join("|");
  useEffect(() => {
    if (!favs.length) return;
    fetch("/api/updates", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: favs.map((f) => ({ url: f.url, since: readSince(f) })) }) })
      .then((r) => r.json()).then((j) => setCounts(j.counts ?? {})).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const updated = favs.filter((f) => (counts[f.url] ?? 0) > 0);
  const groups = useMemo(() => {
    if (!items) return [];
    return follows.map((name) => ({
      name,
      rows: items.filter((it) => followHit([name], it.title + " " + it.teaser + " " + (it.card?.tags ?? []).join(" "), [...(it.topics ?? []), ...(it.card?.tags ?? [])])).slice(0, 4),
    })).filter((g) => g.rows.length);
  }, [items, follows]);

  const [day, setDay] = useState("");
  useEffect(() => setDay(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })), []);
  const empty = items !== null && !updated.length && !groups.length;
  return (
    <main className="narrow">
      <h1 className="page-title">Your digest</h1>
      <p className="lede">{day ? day + ". " : ""}What changed in the stories you saved, and the latest on the companies and topics you follow.</p>

      {updated.length > 0 && (
        <section className="sec">
          <h5>Saved stories with new developments</h5>
          {updated.map((f) => (
            <article className="srow" key={f.url}>
              <h3><Link href={`/story?u=${encodeURIComponent(f.url)}`}>{f.card?.v === 2 ? f.card.headline : f.title}</Link><span className="updbadge">Updated</span></h3>
              <p className="fine">{counts[f.url]} {counts[f.url] === 1 ? "change" : "changes"} since you last read it.</p>
            </article>
          ))}
        </section>
      )}

      {groups.map((g) => (
        <section className="sec" key={g.name}>
          <h5>{g.name}</h5>
          {g.rows.map((it) => (
            <article className="srow savedrow" key={it.url}>
              <div className="saved-img"><StoryImage size="thumb" seed={it.url} text={it.title + " " + it.teaser} credit={false} /></div>
              <div>
                <div className="meta"><span>{it.source}</span><span className="dot">·</span><span>{when(it.published)}</span></div>
                <h3><Link href={`/story?u=${encodeURIComponent(it.url)}`} onPointerEnter={() => warmStory(it.url)}>{it.card?.headline ?? it.title}</Link></h3>
                {it.card?.summary?.text && <p>{it.card.summary.text}</p>}
              </div>
            </article>
          ))}
        </section>
      ))}

      {items === null && <p className="empty">Loading your digest…</p>}
      {empty && (
        <p className="empty">
          {follows.length === 0 && favs.length === 0
            ? <>Nothing to show yet. Open a story and tap a company or topic to follow it, or save a story. Your digest fills in from there.</>
            : <>Nothing new today for what you follow and save. Check back tomorrow, or <Link href="/">see today&rsquo;s news</Link>.</>}
        </p>
      )}
      <p className="fine" style={{ marginTop: 28 }}>Following {follows.length === 0 ? "nothing yet" : follows.join(", ")}. <Link href="/saved">Use this on all your devices</Link>. An emailed version is coming.</p>
    </main>
  );
}
