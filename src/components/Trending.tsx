"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { log } from "@/lib/store";

type Trend = { title: string; url: string; source: string; rank: number; label: string };

export default function Trending() {
  const [items, setItems] = useState<Trend[] | null>(null);
  useEffect(() => {
    let dead = false;
    fetch("/api/trending").then((r) => r.json()).then((j) => !dead && setItems(j.items ?? [])).catch(() => !dead && setItems([]));
    return () => { dead = true; };
  }, []);
  if (items && items.length === 0) return null;
  return (
    <aside className="trend" aria-label="Trending in tech news">
      <Link className="weekcard" href="/week">
        <span className="wk-ic" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></span>
        <span className="wk-tx"><strong>This week in tech</strong><span>Three changes and who they affect</span></span>
        <span className="wk-go" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6"/></svg></span>
      </Link>
      <h2><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c.5 3-1 4.6-2.6 6.4C7.8 10.2 6.5 12 6.5 14.5A5.5 5.5 0 0 0 12 20a5.5 5.5 0 0 0 5.5-5.5c0-2-.9-3.4-1.9-4.7-.3 1.2-.9 2-1.8 2.4C14.4 9.6 14.3 5 12 2z"/></svg>Trending in tech news</h2>
      <p className="fine">Each outlet&rsquo;s own most-read list, right now.</p>
      {items === null && <p className="empty">Loading…</p>}
      <ol>
        {items?.slice(0, 10).map((t, i) => (
          <li key={t.url} className={i < 3 ? "top" : undefined}>
            <span className="rk" aria-hidden="true">{i + 1}</span>
            <Link href={`/story?u=${encodeURIComponent(t.url)}`} onClick={() => log("trending_click", { url: t.url, source: t.source, rank: t.rank })}>{t.title}<small>{t.source}</small></Link>
          </li>
        ))}
      </ol>
    </aside>
  );
}
