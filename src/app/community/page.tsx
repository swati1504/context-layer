"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Discussion from "@/components/Discussion";
import StoryImage from "@/components/StoryImage";

type Thread = { url: string; title: string; count: number; latest: { name: string; body: string; ts: string } };
type Story = { url: string; title: string; topics?: string[]; card?: { headline: string } | null };

export default function Community() {
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const loadThreads = useCallback(() => {
    fetch("/api/comments").then((r) => r.json()).then((j) => setThreads(j.threads ?? [])).catch(() => setThreads([]));
  }, []);
  useEffect(() => {
    loadThreads();
    fetch("/api/feed").then((r) => r.json()).then((j) => setStories((j.items ?? []).slice(0, 8))).catch(() => {});
  }, [loadThreads]);
  const talked = new Set((threads ?? []).map((t) => t.url));
  const link = (u: string) => `/story?u=${encodeURIComponent(u)}#discussion`;
  return (
    <main className="narrow" style={{ paddingTop: 36 }}>
      <h1 className="page-title">Community</h1>
      <p className="lede" style={{ marginTop: 0 }}>Talk about tech news with other readers. Comments are opinions, separate from the reporting. <Link href="/community/me">Your profile</Link></p>

      <Discussion url="community:general" title="General discussion" heading="Open discussion" prompt="Share a thought, question or opinion about tech news" note="Reader opinions · not part of the reporting." />

      <h2 className="feed-head" style={{ marginTop: 40 }}>Conversations about stories</h2>
      {threads === null && <p className="empty">Loading…</p>}
      {threads?.length === 0 && <p className="empty">No story conversations yet. Open any story and use its discussion box.</p>}
      {threads?.map((t) => (
        <article className="row threadrow" key={t.url}>
          <Link href={link(t.url)} className="thumbbox" aria-hidden="true" tabIndex={-1}><StoryImage size="thumb" seed={t.url} text={t.title || "Story"} credit={false} /></Link>
          <div>
            <h3><Link href={link(t.url)}>{t.title || "Story"}</Link></h3>
            <p className="fine" style={{ margin: "0 0 6px" }}>{t.count} {t.count === 1 ? "comment" : "comments"}</p>
            <p style={{ margin: 0 }}><strong>{t.latest.name}:</strong> {t.latest.body}</p>
          </div>
        </article>
      ))}

      <h2 className="feed-head" style={{ marginTop: 40 }}>More stories to talk about</h2>
      <div className="related" style={{ margin: "20px 0 0", padding: 0, border: 0 }}>
      <ul className="relgrid">
        {stories.filter((s) => !talked.has(s.url)).map((s) => (
          <li key={s.url}>
            <Link href={link(s.url)}>
              <StoryImage seed={s.url} text={(s.card?.headline ?? s.title)} topics={s.topics} credit={false} />
              <span className="reltitle">{s.card?.headline ?? s.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      </div>
    </main>
  );
}
