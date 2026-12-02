"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import StoryImage from "@/components/StoryImage";
import { canRename, getMine, rename, useHandle, type Mine } from "@/lib/handle";
import { prettyName, toggleFollow, useFavs, useFollows } from "@/lib/store";
import { getSession } from "@/lib/auth";
import { useProfile } from "@/lib/profile";

const HUES = [212, 262, 168, 28, 340, 48, 190, 120];
const hueOf = (s: string) => HUES[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % HUES.length];
const ago = (iso: string) => { const t = +new Date(iso); if (!t) return ""; const d = Math.round((Date.now() - t) / 864e5); return d < 1 ? "Today" : d === 1 ? "Yesterday" : `${d} days ago`; };

export default function Me() {
  const handle = useHandle();
  const favs = useFavs();
  const follows = useFollows();
  const profile = useProfile();
  const [mine, setMine] = useState<Mine[]>([]);
  const [val, setVal] = useState("");
  const [editing, setEditing] = useState(false);
  const [err, setErr] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => { setMine(getMine()); getSession().then((s) => setEmail(s?.user.email ?? null)); }, []);
  const hue = hueOf(handle || "x");
  const interests = profile?.interests ?? [];
  const stats: { n: number; label: string; href: string }[] = [
    { n: mine.length, label: mine.length === 1 ? "comment" : "comments", href: "#comments" },
    { n: favs.length, label: "saved", href: "#saved" },
    { n: follows.length, label: "following", href: "#following" },
    { n: interests.length, label: interests.length === 1 ? "interest" : "interests", href: "#interests" },
  ];

  return (
    <main className="narrow me">
      <p className="fine" style={{ margin: "36px 0 16px" }}><Link href="/community">← Community</Link></p>

      <section className="mecard">
        <div className="avatar" style={{ background: `hsl(${hue} 70% 90%)`, color: `hsl(${hue} 55% 28%)`, borderColor: `hsl(${hue} 55% 75%)` }} aria-hidden="true">{(handle || "?")[0]?.toUpperCase()}</div>
        <div className="mebody">
          {editing ? (
            <form className="rename" onSubmit={(e) => { e.preventDefault(); if (!rename(val)) setErr("Use 2 to 24 letters or numbers."); else { setEditing(false); setErr(""); } }}>
              <label htmlFor="newname">Pick your new name. You can change it once.</label>
              <div className="paste">
                <input id="newname" value={val} maxLength={24} autoFocus onChange={(e) => setVal(e.target.value)} />
                <button className="btn">Save name</button>
                <button type="button" className="quiet" onClick={() => { setEditing(false); setErr(""); }}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="mename">{handle || "Your profile"}</h1>
              <p className="mesub">Your name in the community. It shows on your comments, and it is not your real name or email.</p>
              {canRename() ? <button className="ghost" onClick={() => { setVal(handle); setEditing(true); }}>Change name</button> : <p className="fine" style={{ margin: 0 }}>You have used your one name change.</p>}
            </>
          )}
          {err && <p className="err" role="alert">{err}</p>}
        </div>
      </section>

      <ul className="mestats" aria-label="Your activity">
        {stats.map((s) => (
          <li key={s.label}><a href={s.href}><b>{s.n}</b><span>{s.label}</span></a></li>
        ))}
      </ul>

      <p className="fine meacct">{email ? <>Signed in as <b>{email}</b>. Your saved stories and follows follow you across devices. Your community name stays in this browser.</> : <>Your name and comments are saved in this browser. <Link href="/saved">Sign in</Link> to keep your saved stories and follows on every device.</>}</p>

      <h2 className="mehead" id="comments">Your comments</h2>
      {mine.length === 0 && <div className="meempty"><p>No comments yet. Add your take on a story or join a conversation.</p><Link className="btn" href="/community">Browse conversations</Link></div>}
      {mine.map((m) => (
        <article className="mecomment" key={m.id}>
          <p>{m.body}</p>
          <p className="fine">{ago(m.ts)} · {m.url.startsWith("community:") ? <Link href="/community">Open discussion</Link> : <Link href={`/story?u=${encodeURIComponent(m.url)}#discussion`}>{m.title || "Story"}</Link>}</p>
        </article>
      ))}

      <h2 className="mehead" id="saved">Saved stories</h2>
      {favs.length === 0 ? <div className="meempty"><p>Nothing saved yet. Save a story and we will tell you when it develops.</p><Link className="btn" href="/">Find a story</Link></div> : (
        <>
          <div className="mesaved">
            {favs.slice(0, 6).map((f) => (
              <Link className="msv" key={f.url} href={`/story?u=${encodeURIComponent(f.url)}`}>
                <StoryImage size="thumb" seed={f.url} text={f.title} credit={false} />
                <span>{f.card?.v === 2 ? f.card.headline : f.title}</span>
              </Link>
            ))}
          </div>
          {favs.length > 6 && <p className="fine"><Link href="/saved">See all {favs.length} saved stories</Link></p>}
        </>
      )}

      <h2 className="mehead" id="following">Following</h2>
      {follows.length === 0 ? <div className="meempty"><p>You are not following anything yet. Tap a company or topic on any story to follow it.</p><Link className="btn" href="/digest">Find things to follow</Link></div> : (
        <>
          <div className="tagrow">{follows.map((f) => <button key={f} type="button" className="tagbtn" aria-pressed="true" title="Tap to unfollow" onClick={() => toggleFollow(f)}><span aria-hidden="true">✓</span> {prettyName(f)}</button>)}</div>
          <p className="fine">Tap one to unfollow. <Link href="/digest">See your digest</Link></p>
        </>
      )}

      <h2 className="mehead" id="interests">Your interests</h2>
      {interests.length ? <ul className="tags mint">{interests.map((i) => <li key={i}>{i}</li>)}</ul> : <div className="meempty"><p>None picked yet. Use “Your picks” in the header to rank your feed.</p></div>}
    </main>
  );
}
