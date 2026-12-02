"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { log } from "@/lib/store";
import { addMine, useHandle } from "@/lib/handle";

type C = { id: string; parent: string | null; name: string; body: string; ts: string; likes?: number };
const ERR: Record<string, string> = {
  bad_code: "That invite code isn't right.",
  bad_name: "Pick a display name between 2 and 24 characters.",
  bad_body: "Comments need 2 to 280 characters.",
  no_links: "Links are not allowed in comments.",
  slow_down: "Slow down a little and try again in a minute.",
  closed: "Posting isn't open yet.",
  server: "Could not post that. Try again.",
  bad_request: "Could not post that. Try again.",
};
const get = (k: string) => { try { return localStorage.getItem(k) ?? ""; } catch { return ""; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };
const ago = (iso: string) => {
  const m = Math.max(1, Math.round((Date.now() - +new Date(iso)) / 60000));
  return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
};

const likedSet = (): string[] => { try { return JSON.parse(get("cl_liked") || "[]"); } catch { return []; } };
function Vote({ c, onChange }: { c: C; onChange: (likes: number) => void }) {
  const [liked, setLiked] = useState(false);
  useEffect(() => { setLiked(likedSet().includes(c.id)); }, [c.id]);
  async function tap() {
    const next = !liked;
    setLiked(next);
    put("cl_liked", JSON.stringify(next ? [...likedSet(), c.id] : likedSet().filter((x) => x !== c.id)));
    onChange(Math.max(0, (c.likes ?? 0) + (next ? 1 : -1)));
    try {
      const r = await fetch("/api/comments", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ vote: c.id, undo: !next }) });
      if (r.ok) onChange((await r.json()).likes);
    } catch {}
  }
  return (
    <button type="button" className={"vote" + (liked ? " on" : "")} aria-pressed={liked} aria-label={liked ? "Remove your upvote" : "Upvote this comment"} onClick={tap}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2l4.5 7h-9z" fill="currentColor" /></svg>
      <span>{c.likes ?? 0}</span>
    </button>
  );
}

export function Form({ url, title, parent, onPosted, onCancel, placeholder, needsCode }: { url: string; title: string; parent?: string; onPosted: (c: C) => void; onCancel?: () => void; placeholder: string; needsCode?: boolean }) {
  const name = useHandle();
  const [code, setCode] = useState("");
  const [body, setBody] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasCode, setHasCode] = useState(false);
  useEffect(() => { setCode(get("cl_code")); setHasCode(!!get("cl_code")); }, []);
  async function post(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const r = await fetch("/api/comments", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, title, name, code, body, parent: parent ?? null }) });
      const j = await r.json();
      if (!r.ok) { setErr(ERR[j.error] ?? ERR.server); return; }
      addMine({ id: j.comment.id, url, title, body: j.comment.body, ts: j.comment.ts }); put("cl_code", code.trim());
      log("comment_post", { url, reply: !!parent });
      setBody("");
      onPosted(j.comment);
    } catch { setErr(ERR.server); } finally { setBusy(false); }
  }
  return (
    <form className="cform" onSubmit={post}>
      <p className="fine" style={{ margin: "0 0 8px" }}>Posting as <strong>{name || "…"}</strong>. A name is picked for you, so there is nothing to sign up for. <Link href="/community/me">Your profile</Link></p>
      {needsCode && !hasCode && <div className="crow"><label>Invite code<input value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" /></label></div>}
      <textarea aria-label="Your comment" placeholder={placeholder} maxLength={280} rows={parent ? 2 : 3} value={body} onChange={(e) => setBody(e.target.value)} />
      <div className="actions" style={{ marginTop: 8 }}>
        <button className="btn" disabled={busy || body.trim().length < 2 || !name || (!!needsCode && !code.trim())}>{busy ? "Posting…" : parent ? "Reply" : "Post comment"}</button>
        {onCancel && <button type="button" className="quiet" onClick={onCancel}>Cancel</button>}
        <span className="fine">{280 - body.length} characters left</span>
      </div>
      {err && <p className="err" role="alert" style={{ margin: "8px 0 0" }}>{err}</p>}
    </form>
  );
}

export default function Discussion({ url, title, heading = "Discussion", prompt = "What do you think about this story?", note = "Reader opinions · not part of the reporting.", compact = false }: { url: string; title: string; heading?: string; prompt?: string; note?: string; compact?: boolean }) {
  const [list, setList] = useState<C[] | null>(null);
  const [open, setOpen] = useState(true);
  const [needsCode, setNeedsCode] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [sort, setSort] = useState<"top" | "new">("top");
  const [shown, setShown] = useState(6);
  const [openKids, setOpenKids] = useState<string[]>([]);
  const load = useCallback(() => {
    fetch("/api/comments?u=" + encodeURIComponent(url)).then((r) => r.json()).then((j) => { setList(j.comments ?? []); setOpen(j.open !== false); setNeedsCode(!!j.needsCode); }).catch(() => setList([]));
  }, [url]);
  useEffect(() => { load(); }, [load]);
  const setLikes = (id: string, likes: number) => setList((l) => (l ?? []).map((x) => (x.id === id ? { ...x, likes } : x)));
  const all = (list ?? []).filter((c) => !c.parent).sort((a, b) => sort === "new" ? +new Date(b.ts) - +new Date(a.ts) : (b.likes ?? 0) - (a.likes ?? 0) || +new Date(a.ts) - +new Date(b.ts));
  const tops = compact ? all.slice(0, shown) : all;
  const kids = (id: string) => (list ?? []).filter((c) => c.parent === id);
  const composer = open ? (
    <Form needsCode={needsCode} url={url} title={title} placeholder={prompt} onPosted={(n) => setList((l) => [...(l ?? []), n])} />
  ) : <p className="fine">Posting isn&rsquo;t open yet. You can read the discussion here.</p>;
  const nTop = all.length;
  return (
    <section className="disc" id="discussion" aria-label="Discussion">
      <h2>{heading}{list && list.length > 0 ? ` (${list.length})` : ""}</h2>
      <p className="fine">{note}</p>
      {compact && <div className="composer-top">{composer}</div>}
      {compact && nTop > 1 && (
        <div className="sortbar" role="group" aria-label="Sort comments">
          <span className="fine">Sort by</span>
          <button type="button" className={sort === "top" ? "on" : ""} aria-pressed={sort === "top"} onClick={() => setSort("top")}>Most upvoted</button>
          <button type="button" className={sort === "new" ? "on" : ""} aria-pressed={sort === "new"} onClick={() => setSort("new")}>Newest</button>
        </div>
      )}
      {list && list.length === 0 && <p className="empty" style={{ margin: "12px 0" }}>No comments yet. Start the conversation.</p>}
      {tops.map((c) => {
        const ks = kids(c.id);
        const expanded = !compact || openKids.includes(c.id) || replyTo === c.id;
        return (
          <div className="cmt" key={c.id}>
            <p className="cmeta"><strong>{c.name}</strong> <span>{ago(c.ts)}</span></p>
            <p className="cbody">{c.body}</p>
            <div className="cacts">
              <Vote c={c} onChange={(n) => setLikes(c.id, n)} />
              {open && <button className="linkbtn" onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}>Reply</button>}
              {compact && ks.length > 0 && <button className="linkbtn" aria-expanded={expanded} onClick={() => setOpenKids((o) => (o.includes(c.id) ? o.filter((x) => x !== c.id) : [...o, c.id]))}>{expanded ? "Hide replies" : `${ks.length} ${ks.length === 1 ? "reply" : "replies"}`}</button>}
            </div>
            {expanded && ks.map((k) => (
              <div className="cmt reply" key={k.id}>
                <p className="cmeta"><strong>{k.name}</strong> <span>{ago(k.ts)}</span></p>
                <p className="cbody">{k.body}</p>
                <div className="cacts"><Vote c={k} onChange={(n) => setLikes(k.id, n)} /></div>
              </div>
            ))}
            {replyTo === c.id && <Form needsCode={needsCode} url={url} title={title} parent={c.id} placeholder="Write a reply" onCancel={() => setReplyTo(null)} onPosted={(n) => { setList((l) => [...(l ?? []), n]); setReplyTo(null); setOpenKids((o) => [...o, c.id]); }} />}
          </div>
        );
      })}
      {compact && all.length > shown && <button type="button" className="btn sec-btn morebtn" onClick={() => setShown((n) => n + 6)}>Show more comments ({all.length - shown} left)</button>}
      {!compact && composer}
    </section>
  );
}
