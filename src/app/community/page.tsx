"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Discussion from "@/components/Discussion";
import StoryImage from "@/components/StoryImage";

type Thread = { url: string; title: string; count: number; latest: { name: string; body: string; ts: string } };
type Story = { url: string; title: string; topics?: string[]; card?: { headline: string } | null };

export default function Community() {
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [tab, setTab] = useState<"open" | "stories">("open");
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
      <p className="lede" style={{ marginTop: 0 }}>Readers talk about the news here. Comments are opinions, not reporting. A name is picked for you, so there is nothing to sign up for. <Link href="/community/me">Your profile</Link></p>

      <div className="ctabs" role="tablist" aria-label="Community sections">
        <button role="tab" aria-selected={tab === "open"} className={tab === "open" ? "on" : ""} onClick={() => setTab("open")}>
          <strong>Open talk</strong><span>Anything in tech news</span>
        </button>
        <button role="tab" aria-selected={tab === "stories"} className={tab === "stories" ? "on" : ""} onClick={() => setTab("stories")}>
          <strong>Story threads{threads && threads.length ? ` (${threads.length})` : ""}</strong><span>Talk under one story</span>
        </button>
      </div>

      {tab === "open" && (
        <Discussion compact url="community:general" title="General discussion" heading="Open talk" prompt="What did you read today? Share a take on tech news" note="Start a post or reply to one. Upvote what you agree with." />
      )}

      {tab === "stories" && (
        <>
          <h2 className="feed-head" style={{ marginTop: 28 }}>Conversations about stories</h2>
          <p className="fine" style={{ margin: "0 0 4px" }}>Pick a thread to read it, or open any story below and start one.</p>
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

      <h2 className="feed-head" style={{ marginTop: 40 }}>Start a thread on a story</h2>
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
        </>
      )}
    </main>
  );
}
