"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import StoryImage from "@/components/StoryImage";
import { followHit, log, useFollows, warmStory } from "@/lib/store";

type Item = { title: string; url: string; source: string; teaser: string; published: string; topics: string[]; card: { headline?: string; tags?: string[]; summary?: { text: string } } | null };
const when = (iso: string) => { const t = +new Date(iso); if (!t) return ""; const h = Math.round((Date.now() - t) / 36e5); return h < 1 ? "Just now" : h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`; };

export default function Digest() {
  const follows = useFollows();
  const [items, setItems] = useState<Item[] | null>(null);
  useEffect(() => { log("digest_view"); fetch("/api/feed").then((r) => r.json()).then((j) => setItems(j.items ?? [])).catch(() => setItems([])); }, []);
  const groups = useMemo(() => {
    if (!items) return [];
    return follows.map((name) => ({
      name,
      rows: items.filter((it) => followHit([name], it.title + " " + it.teaser + " " + (it.card?.tags ?? []).join(" "), [...(it.topics ?? []), ...(it.card?.tags ?? [])])).slice(0, 4),
    })).filter((g) => g.rows.length);
  }, [items, follows]);

  const [day, setDay] = useState("");
  useEffect(() => setDay(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })), []);
  const empty = items !== null && !groups.length;
  return (
    <main className="narrow">
      <h1 className="page-title">Your digest</h1>
      <p className="lede">{day ? day + ". " : ""}The latest on the companies and topics you follow.</p>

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
          {follows.length === 0
            ? <>Nothing to show yet. Open any story and tap a company or topic to follow it. The latest stories about it will show up here.</>
            : <>Nothing new today about what you follow. Check back tomorrow, or <Link href="/">see today&rsquo;s news</Link>.</>}
        </p>
      )}
      <p className="fine" style={{ marginTop: 28 }}>Following {follows.length === 0 ? "nothing yet" : follows.join(", ")}. Changes to stories you saved are on the <Link href="/saved">Saved</Link> page. An emailed digest is coming.</p>
    </main>
  );
}
