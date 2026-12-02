"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { log } from "@/lib/store";
import { fragmentUrl } from "@/components/ContextCard";

const S = [
  { id: "s1", pre: "CloudVault said Tuesday it will use ", term: "federated learning", post: " to improve search across customer backups." },
  { id: "s2", text: "Customers who do not opt out by March 3 will have their backups scanned and used to train the company’s models." },
  { id: "s3", text: "The opt-out is in account settings under Privacy." },
  { id: "s4", text: "The company did not say how long training data will be kept." },
] as const;
const DEF = "training a model on many devices without collecting their raw data in one place.";

function Article({ marked = [], onTerm, termOpen, changed }: { marked?: string[]; onTerm?: () => void; termOpen?: boolean; changed?: boolean }) {
  const m = (id: string) => (marked.includes(id) ? " hit" : "");
  return (
    <div className="art">
      <p className="art-meta">Example story <span className="reason">Saved</span></p>
      <h4>CloudVault will train its AI on customer backups</h4>
      <p className={"art-s" + m("s1")}>
        {S[0].pre}
        {onTerm ? <button className="term" aria-expanded={termOpen} onClick={onTerm}>{S[0].term}</button> : S[0].term}
        {S[0].post}
      </p>
      <p className={"art-s" + m("s2")}>
        {changed ? <>Customers who do not opt out by <s className="art-old">March 3</s> <b className="art-new">March 17</b> will have their backups scanned and used to train the company’s models.</> : S[1].text}
      </p>
      <p className={"art-s" + m("s3")}>{S[2].text}</p>
      <p className={"art-s" + m("s4")}>{S[3].text}</p>
    </div>
  );
}

type Tab = "explain" | "check" | "ask" | "views" | "follow" | "changes";
const TABS: { id: Tab; label: string; color: string; title: string; text: string }[] = [
  { id: "explain", label: "Explain", color: "y", title: "Tap any word you don’t know", text: "Jargon is underlined. Tap it, or highlight any sentence, and get a plain-language explanation grounded in the story you’re reading." },
  { id: "check", label: "Check", color: "b", title: "Every claim shows its source", text: "Each sentence in a summary links to the exact passage in the article. One click opens it, scrolled to those words. If we can’t find the passage, the claim doesn’t appear." },
  { id: "ask", label: "Ask", color: "g", title: "Ask anything, get an honest answer", text: "Every answer cites the article. When the story doesn’t cover your question, the assistant says so instead of guessing." },
  { id: "views", label: "Compare", color: "p", title: "See where people stand", text: "For stories people disagree about, see who supports it, who objects and why, each side linked to its own coverage." },
  { id: "follow", label: "Follow", color: "l", title: "Follow the companies and topics you care about", text: "Follow OpenAI, Apple, chips or privacy. Your feed leans toward them and your Digest gathers the latest in one place." },
  { id: "changes", label: "Catch up", color: "y", title: "See what changed since you last read", text: "Save a story and we track it. When you come back, you see what’s new, what changed and what’s still unclear." },
];

export default function Tour() {
  const [tab, setTab] = useState<Tab>("explain");
  const t = TABS.find((x) => x.id === tab)!;
  return (
    <div className="tour" id="tour">
      <div className="tour-tabs" role="tablist" aria-label="What Context Layer does">
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} data-c={x.color} className={"tour-tab" + (tab === x.id ? " on" : "")} onClick={() => { setTab(x.id); log("landing_tab", { tab: x.id }); }}>{x.label}</button>
        ))}
      </div>
      <div className="tour-body" role="tabpanel" data-c={t.color}>
        <div className="tour-copy">
          <h3>{t.title}</h3>
          <p>{t.text}</p>
          <p className="tour-note">Everything in the example is clickable. The story is made up.</p>
        </div>
        <div className="tour-stage" key={tab}>
          {tab === "explain" && <Explain />}
          {tab === "check" && <Check />}
          {tab === "ask" && <Ask />}
          {tab === "views" && <Views />}
          {tab === "follow" && <Follow />}
          {tab === "changes" && <Changes />}
        </div>
      </div>
    </div>
  );
}

function Explain() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Article onTerm={() => setOpen(!open)} termOpen={open} />
      {open ? <p className="st-pop"><b>federated learning:</b> {DEF}</p> : <p className="st-hint">Tap the underlined words in the first sentence.</p>}
    </>
  );
}

function Check() {
  const [src, setSrc] = useState<string | null>("s2");
  const claims = [
    { t: "Backups of customers who don’t opt out by March 3 will be used to train its models.", id: "s2" },
    { t: "Opting out is done in account settings.", id: "s3" },
  ];
  return (
    <>
      <Article marked={src ? [src] : []} />
      <div className="st-sum">
        <p className="q">Summary</p>
        {claims.map((c, i) => (
          <p key={c.id}>{c.t} <button className={"cite" + (src === c.id ? " on" : "")} aria-pressed={src === c.id} onClick={() => setSrc(src === c.id ? null : c.id)}>{i + 1}</button></p>
        ))}
      </div>
      {!src && <p className="st-hint">Tap a number to see the passage in the story.</p>}
    </>
  );
}

function Ask() {
  const qs = [
    { q: "When is the deadline?", a: "March 3 for customers who want to opt out.", ids: ["s2"] },
    { q: "Where do I opt out?", a: "In account settings, under Privacy.", ids: ["s3"] },
    { q: "Will it train on my photos?", a: "", ids: [] as string[] },
  ];
  const [i, setI] = useState<number | null>(0);
  const cur = i === null ? null : qs[i];
  return (
    <>
      <Article marked={cur ? cur.ids : []} />
      <div className="st-qs">
        {qs.map((x, k) => <button key={x.q} className={"st-q" + (i === k ? " on" : "")} onClick={() => setI(k)}>{x.q}</button>)}
      </div>
      {cur ? (cur.a ? <p className="st-ans">{cur.a} <span className="cite">{cur.ids[0] === "s2" ? 2 : 3}</span></p> : <p className="st-ans st-no">The story doesn’t say, so we can’t answer that. We’d rather tell you than guess.</p>) : <p className="st-hint">Pick a question. One of them can’t be answered.</p>}
    </>
  );
}

function Views() {
  const rows = [
    { k: "Privacy groups", say: "Opting out should be the default, not something you have to find.", tone: "against" },
    { k: "The company", say: "Training on backups makes search and recovery better for everyone.", tone: "for" },
    { k: "Analysts", say: "The real test is how easy the opt-out is to find and use.", tone: "mid" },
  ];
  const [on, setOn] = useState(0);
  return (
    <>
      <p className="q">Where do people stand?</p>
      <div className="st-qs">{rows.map((r, k) => <button key={r.k} className={"st-q" + (on === k ? " on" : "")} onClick={() => setOn(k)}>{r.k}</button>)}</div>
      <div className={"st-row big " + rows[on].tone}><b>{rows[on].k}</b><span>{rows[on].say}</span><span className="st-read">Read their coverage</span></div>
    </>
  );
}

const FEED = [
  { t: "OpenAI ships a cheaper model for developers", tags: ["OpenAI", "AI"] },
  { t: "Apple pushes its on-device AI to more countries", tags: ["Apple", "AI"] },
  { t: "A new chip fab breaks ground in Arizona", tags: ["Chips"] },
  { t: "Regulators question app store data practices", tags: ["Privacy", "Apple"] },
];
function Follow() {
  const all = ["OpenAI", "Apple", "Chips", "Privacy"];
  const [on, setOn] = useState<string[]>(["OpenAI"]);
  const flip = (x: string) => setOn((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]));
  const list = FEED.filter((f) => f.tags.some((t) => on.includes(t)));
  return (
    <>
      <div className="st-chips">{all.map((x) => <button key={x} className={"st-chip" + (on.includes(x) ? " on" : "")} aria-pressed={on.includes(x)} onClick={() => flip(x)}>{on.includes(x) ? "Following " : "Follow "}{x}</button>)}</div>
      <p className="q">Your Digest</p>
      {list.length === 0 ? <p className="st-hint">Follow something to fill your Digest.</p> : <ul className="st-feed">{list.map((f) => <li key={f.t}>{f.t}<span>{f.tags.filter((t) => on.includes(t)).join(" · ")}</span></li>)}</ul>}
    </>
  );
}

function Changes() {
  const [back, setBack] = useState(false);
  return (
    <>
      <Article changed={back} />
      {back ? <p className="st-ans"><span className="st-badge">Changed</span> The opt-out deadline moved from March 3 to March 17. <span className="st-hint">Since you last read, 6 days ago.</span></p> : <button className="btn sec-btn" onClick={() => setBack(true)}>Come back a week later</button>}
    </>
  );
}

function Stage({ tab }: { tab: Tab }) {
  return (
    <div className="tour-stage" key={tab}>
      {tab === "explain" && <Explain />}
      {tab === "check" && <Check />}
      {tab === "ask" && <Ask />}
      {tab === "views" && <Views />}
      {tab === "follow" && <Follow />}
      {tab === "changes" && <Changes />}
    </div>
  );
}

/* Desktop: the story stays put while you scroll and each step acts on it */
export function Scrolly() {
  const [active, setActive] = useState<Tab>("explain");
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setActive(e.target.getAttribute("data-tab") as Tab);
    }, { rootMargin: "-40% 0px -40% 0px" });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);
  return (
    <div className="scrolly">
      <ol className="sc-steps">
        {TABS.map((x, i) => (
          <li key={x.id} data-tab={x.id} ref={(el) => { refs.current[i] = el; }} className={"sc-step" + (active === x.id ? " on" : "")}>
            <h3>{x.title}</h3>
            <p>{x.text}</p>
          </li>
        ))}
      </ol>
      <div className="sc-side">
        <div className="sc-stage"><Stage tab={active} /></div>
        <p className="tour-note">Everything here is clickable. The story is made up.</p>
      </div>
    </div>
  );
}

/* Words darken as you scroll past them */
export function Reveal({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  const [p, setP] = useState(1);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const f = () => {
      const r = ref.current!.getBoundingClientRect(), vh = window.innerHeight;
      setP(Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.25))));
    };
    f();
    window.addEventListener("scroll", f, { passive: true });
    window.addEventListener("resize", f);
    return () => { window.removeEventListener("scroll", f); window.removeEventListener("resize", f); };
  }, []);
  return <p ref={ref} className="reveal">{words.map((w, i) => <span key={i} className={i / words.length < p ? "on" : ""}>{w} </span>)}</p>;
}

type Demo = { url: string; source: string; headline: string; term: string; plain: string; termText: string; claim: { text: string; quote: string; srcUrl: string } };
const FALLBACK: Demo = {
  url: "", source: "Example", headline: "CloudVault will train its AI on customer backups", term: "federated learning", plain: DEF,
  termText: "CloudVault said Tuesday it will use federated learning to improve search across customer backups.",
  claim: { text: "Customers who do not opt out by March 3 will have their backups used to train its models", quote: "Customers who do not opt out by March 3 will have their backups scanned and used to train the company's models.", srcUrl: "" },
};

function TermSentence({ text, term, open, onTap }: { text: string; term: string; open: boolean; onTap: () => void }) {
  const i = text.toLowerCase().indexOf(term.toLowerCase());
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<button className="term" aria-expanded={open} onClick={onTap}>{text.slice(i, i + term.length)}</button>{text.slice(i + term.length)}</>;
}

/* Hero: a real, already-checked story from today's feed (falls back to an example) */
export function HeroCard() {
  const [demo, setDemo] = useState<Demo | null | undefined>(undefined);
  const [term, setTerm] = useState(false);
  const [src, setSrc] = useState(false);
  const touched = useRef(false);
  useEffect(() => {
    fetch("/api/welcome-demo").then((r) => r.json()).then((j) => setDemo(j.none ? null : j)).catch(() => setDemo(null));
  }, []);
  useEffect(() => {
    if (demo === undefined) return;
    const a = setTimeout(() => { if (!touched.current) setTerm(true); }, 1200);
    const b = setTimeout(() => { if (!touched.current) setSrc(true); }, 2800);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [demo]);
  const d = demo === undefined ? null : demo ?? FALLBACK;
  const real = !!demo;
  const tap = (f: () => void, name: string) => { touched.current = true; f(); log("landing_demo", { what: name, real }); };
  return (
    <div className="hc">
      <div className="hc-card">
        {!d ? <div className="hc-skel" aria-hidden="true"><i /><i /><i /></div> : (
          <>
            <p className="art-meta">{real ? `From today’s feed · ${d.source}` : "Example story"}</p>
            <h4>{d.headline}</h4>
            <p className="art-s"><TermSentence text={d.termText} term={d.term} open={term} onTap={() => tap(() => setTerm(!term), "term")} /></p>
            {term && <p className="st-pop"><b>{d.term}:</b> {d.plain}</p>}
            <p className={"art-s" + (src ? " hit" : "")}>{d.claim.text.replace(/\.$/, "")} <button className={"cite" + (src ? " on" : "")} aria-pressed={src} onClick={() => tap(() => setSrc(!src), "cite")}>1</button></p>
            {src && <p className="passage">“<mark>{d.claim.quote}</mark>”{real && d.claim.srcUrl && <> <a className="st-src" href={fragmentUrl(d.claim.srcUrl, d.claim.quote)} target="_blank" rel="noreferrer">Open it in the article</a></>}</p>}
            {!term && !src && <p className="st-hint">Go on, tap the underline and the 1.</p>}
            {real && <a className="hc-open" href={`/story?u=${encodeURIComponent(d.url)}`}>Read the full explainer</a>}
          </>
        )}
      </div>
    </div>
  );
}

/* Hero: paste a link and go straight to the explained story */
export function PasteHero() {
  const r = useRouter();
  const [v, setV] = useState("");
  const [err, setErr] = useState("");
  function go(e: React.FormEvent) {
    e.preventDefault();
    let u = v.trim();
    if (u && !/^https?:\/\//i.test(u) && /^[\w-]+(\.[\w-]+)+/.test(u)) u = "https://" + u;
    try { const x = new URL(u); if (!/^https?:$/.test(x.protocol)) throw 0; } catch { setErr("Paste a link to a news story. It should start with http."); return; }
    try { localStorage.setItem("cl_seen", "1"); } catch {}
    log("landing_paste");
    r.push(`/story?u=${encodeURIComponent(u)}`);
  }
  return (
    <form className="pastehero" onSubmit={go}>
      <input value={v} onChange={(e) => { setV(e.target.value); setErr(""); }} placeholder="Paste a news link" aria-label="Paste a news link" inputMode="url" />
      <button className="btn big" type="submit">Explain it</button>
      {err && <p className="ph-err" role="alert">{err}</p>}
    </form>
  );
}
