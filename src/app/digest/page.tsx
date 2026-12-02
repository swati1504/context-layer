"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import StoryImage from "@/components/StoryImage";
import TagFollow from "@/components/TagFollow";
import { followHit, log, prettyName, toggleFollow, useFollows, warmStory } from "@/lib/store";

type Item = { title: string; url: string; source: string; teaser: string; published: string; topics: string[]; card: { headline?: string; tags?: string[]; summary?: { text: string } } | null };
const when = (iso: string) => { const t = +new Date(iso); if (!t) return ""; const h = Math.round((Date.now() - t) / 36e5); return h < 1 ? "Just now" : h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`; };
const SUGGEST = ["OpenAI", "Google", "Apple", "Meta", "Microsoft", "Nvidia", "Anthropic", "Privacy", "Security", "Policy and law", "Health and medicine", "Chips and hardware"];

export default function Digest() {
  const follows = useFollows();
  const [items, setItems] = useState<Item[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [day, setDay] = useState("");
  useEffect(() => {
    log("digest_view");
    setDay(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }));
    fetch("/api/feed").then((r) => r.json()).then((j) => setItems(j.items ?? [])).catch(() => setItems([]));
  }, []);

  const groups = useMemo(() => {
    if (!items) return [];
    return follows.map((name) => ({
      name,
      rows: items.filter((it) => followHit([name], it.title + " " + it.teaser + " " + (it.card?.tags ?? []).join(" "), [...(it.topics ?? []), ...(it.card?.tags ?? [])])).slice(0, 5),
    }));
  }, [items, follows]);
  const shown = groups.filter((g) => g.rows.length && (!sel || g.name === sel));
  const idle = groups.filter((g) => !g.rows.length).map((g) => prettyName(g.name));
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  const more = SUGGEST.filter((s) => !follows.some((f) => f.toLowerCase() === s.toLowerCase())).slice(0, 8);

  return (
    <main className="narrow digest">
      <h1 className="page-title">Your digest</h1>
      <p className="lede">The latest on the companies and topics you follow.</p>
      {day && <p className="datepill">{day}</p>}

      {follows.length > 0 && (
        <div className="fbar" role="group" aria-label="Filter by what you follow">
          <button type="button" className="fchip" aria-pressed={sel === null} onClick={() => setSel(null)}>All{items ? <small>{total}</small> : null}</button>
          {groups.map((g) => (
            <button type="button" className="fchip" key={g.name} aria-pressed={sel === g.name} onClick={() => setSel(sel === g.name ? null : g.name)}>
              {prettyName(g.name)}{items ? <small>{g.rows.length}</small> : null}
            </button>
          ))}
        </div>
      )}

      {shown.map((g) => (
        <section className="dgroup" key={g.name} aria-label={prettyName(g.name)}>
          <div className="ghead">
            <h2>{prettyName(g.name)}</h2>
            <span className="gcount">{g.rows.length} {g.rows.length === 1 ? "story" : "stories"}</span>
            <button type="button" className="unfollow" onClick={() => { toggleFollow(g.name); log("follow", { name: g.name, on: false }); setSel(null); }}>Unfollow</button>
          </div>
          {g.rows.map((it) => (
            <article className="dcard" key={it.url}>
              <div className="saved-img"><StoryImage size="thumb" seed={it.url} text={it.title + " " + it.teaser} credit={false} /></div>
              <div>
                <div className="meta"><span>{it.source}</span><span className="dot">·</span><span>{when(it.published)}</span></div>
                <h3><Link href={`/story?u=${encodeURIComponent(it.url)}`} onPointerEnter={() => warmStory(it.url)}>{it.card?.headline ?? it.title}</Link></h3>
                {it.card?.summary?.text && <p>{it.card.summary.text}</p>}
                <TagFollow tags={it.card?.tags ?? it.topics ?? []} />
              </div>
            </article>
          ))}
        </section>
      ))}

      {items === null && <p className="empty">Loading your digest…</p>}
      {items !== null && follows.length > 0 && !shown.length && <p className="empty">Nothing new today about {idle.join(", ")}. Check back tomorrow, or <Link href="/">see today&rsquo;s news</Link>.</p>}
      {items !== null && follows.length === 0 && (
        <div className="dempty">
          <h2>Follow what matters to you</h2>
          <p>Tap a company or topic below, or open any story and tap one of its tags. The latest stories about it will show up here.</p>
        </div>
      )}

      {more.length > 0 && (
        <div className="suggest">
          <p className="fine">{follows.length ? "Follow more" : "Popular to follow"}</p>
          <div className="tagrow">
            {more.map((s) => <button type="button" className="tagbtn" key={s} onClick={() => { toggleFollow(s); log("follow", { name: s, on: true }); }}><span aria-hidden="true">+</span> {s}</button>)}
          </div>
        </div>
      )}
      <p className="fine" style={{ marginTop: 28 }}>Changes to stories you saved are on the <Link href="/saved">Saved</Link> page. An emailed digest is coming.</p>
    </main>
  );
}
