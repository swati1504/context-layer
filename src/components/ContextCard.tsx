"use client";
import { useEffect, useState } from "react";
import { copyShare, log, markReported, pid, toggleFav, useFavs } from "@/lib/store";

export type Claim = { text: string; quote: string; from: "primary" | "reporting" };
export type Card = {
  v: 2;
  rev?: number;
  headline: string;
  publisher_headline: string;
  summary: Claim & { quotes?: string[]; parts?: Claim[] };
  key_points: Claim[];
  how_it_works: Claim[];
  perspectives: { who: string; stance: string; quote: string; from: "primary" | "reporting" }[];
  jargon: { term: string; plain: string }[];
  question: string;
  tags: string[];
  read_seconds: number;
  verification: { total: number; verified: number; dropped: number };
  approved: boolean;
  sources: { kind: "primary" | "reporting"; name: string; url: string; approved: boolean }[];
};

export const readTime = (s: number) => (s < 60 ? `${s} sec read` : `${Math.round(s / 60)} min read`);
export const factsOf = (c: Card) => [c.summary, ...c.key_points, ...c.how_it_works].map((x) => `${x.text} (${(x as { quotes?: string[] }).quotes?.join(" ... ") ?? x.quote})`).concat(c.perspectives.map((p) => `${p.who}: ${p.stance} (${p.quote})`));

// Opens the original page scrolled to the passage and highlighted (browser text-fragment link).
export function fragmentUrl(url: string, quote: string) {
  if (!url) return "";
  const words = quote.replace(/\s+/g, " ").trim().split(" ");
  const enc = (s: string) => encodeURIComponent(s).replace(/-/g, "%2D");
  const frag = words.length <= 8 ? enc(words.join(" ")) : `${enc(words.slice(0, 4).join(" "))},${enc(words.slice(-4).join(" "))}`;
  return `${url}#:~:text=${frag}`;
}

function ClaimLine({ c, card, section, url, terms }: { c: { text: string; quote: string; from: "primary" | "reporting" }; card: Card; section: string; url: string; terms?: boolean }) {
  const src = card.sources.find((s) => s.kind === c.from) ?? card.sources[card.sources.length - 1];
  const href = fragmentUrl(src?.url ?? "", c.quote);
  return (
    <div className="claim">
      <p>
        {terms ? <TermText text={c.text} jargon={card.jargon} url={url} /> : c.text}
        {href
          ? <a className="tag-from" href={href} target="_blank" rel="noopener noreferrer" title={`Read this in ${src?.name}`} aria-label={`Source: ${src?.name}. ${c.text.slice(0, 60)}`} onClick={() => log("claim_opened", { url, section })}>{src?.name}</a>
          : c.from === "primary" && <span className="tag-from">{src?.name}</span>}
      </p>
    </div>
  );
}


// First one or two jargon terms in a text become tappable, with the same plain explanation as the chips.
export function TermText({ text, jargon, url }: { text: string; jargon: { term: string; plain: string }[]; url: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const hits = jargon
    .map((j) => ({ j, i: text.toLowerCase().indexOf(j.term.toLowerCase()) }))
    .filter((h) => h.i >= 0)
    .sort((a, b) => a.i - b.i)
    .filter((h, k, all) => all.slice(0, k).every((p) => p.i + p.j.term.length <= h.i))
    .slice(0, 2);
  if (!hits.length) return <>{text}</>;
  const out: React.ReactNode[] = [];
  let at = 0;
  hits.forEach((h) => {
    out.push(text.slice(at, h.i));
    out.push(
      <button key={h.j.term} type="button" className="term" aria-expanded={open === h.j.term} onClick={() => { setOpen(open === h.j.term ? null : h.j.term); log("section_open", { url, section: "term", term: h.j.term }); }}>
        {text.slice(h.i, h.i + h.j.term.length)}
      </button>
    );
    at = h.i + h.j.term.length;
  });
  out.push(text.slice(at));
  const def = hits.find((h) => h.j.term === open);
  return <>{out}{def && <span className="termdef"><b>{def.j.term}:</b> {def.j.plain}</span>}</>;
}

// "Sources for this summary": check each sentence and bullet against its quote without leaving the feed.
export function Evidence({ card, url }: { card: Card; url: string }) {
  const [open, setOpen] = useState(false);
  const items: Claim[] = [...(card.summary.parts ?? [{ text: card.summary.text, quote: card.summary.quote, from: card.summary.from }]), ...card.key_points.filter((k) => k.text !== card.summary.text).slice(0, 3)];
  return (
    <div className="evid">
      <button className="linkbtn" aria-expanded={open} onClick={() => { setOpen(!open); if (!open) log("claim_opened", { url, section: "feed_evidence" }); }}>{open ? "Hide sources" : "Sources for this summary"}</button>
      {open && (
        <ul>
          {items.map((c, i) => {
            const src = card.sources.find((s) => s.kind === c.from) ?? card.sources[card.sources.length - 1];
            const href = fragmentUrl(src?.url ?? "", c.quote);
            return (
              <li key={i}>
                <span className="claimtxt">{c.text}</span>
                <q>{c.quote}</q>
                {href && <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Read in ${src?.name}: ${c.text.slice(0, 60)}`}>Read in original ({src?.name})</a>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Simpler({ subject, text, quote, url }: { subject: string; text: string; quote: string; url: string }) {
  const [state, setState] = useState<{ s: "idle" | "load" | "done" | "err"; out?: string }>({ s: "idle" });
  async function go() {
    setState({ s: "load" });
    log("simplify_click", { url, subject });
    try {
      const r = await fetch("/api/simplify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ subject, text, quote }) });
      const j = await r.json();
      setState(r.ok ? { s: "done", out: j.explanation } : { s: "err" });
    } catch { setState({ s: "err" }); }
  }
  return (
    <div style={{ marginTop: 6 }}>
      {state.s !== "done" && <button className="linkbtn" onClick={go} disabled={state.s === "load"}>{state.s === "load" ? "Simplifying…" : "Still confusing?"}</button>}
      {state.s === "err" && <span className="err"> Could not simplify that. Try again.</span>}
      {state.s === "done" && <p className="define"><b>In simpler words:</b> {state.out}</p>}
    </div>
  );
}

function Report({ card, url, onDone }: { card: Card; url: string; onDone: () => void }) {
  const claims = [card.summary, ...card.key_points, ...card.how_it_works].map((c) => c.text).concat(card.perspectives.map((p) => p.stance));
  const [which, setWhich] = useState("");
  const [reason, setReason] = useState("It is not in the source");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  function send(e: React.FormEvent) {
    e.preventDefault();
    const claim = (which || "(whole story)") + (note.trim() ? ` || NOTE: ${note.trim()}` : "");
    log("report", { url, reason });
    markReported(url + "|" + which.slice(0, 40));
    fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, claim, reason, pid: pid() }) }).catch(() => {});
    setSent(which || "the whole story");
  }
  if (sent) return <p className="report" role="status">Thanks. We logged your report on: {sent.length > 90 ? sent.slice(0, 87) + "…" : sent}. The team reviews every report, and a claim that is wrong gets removed or fixed. <button className="linkbtn" onClick={onDone}>Close</button></p>;
  return (
    <form className="report" onSubmit={send} aria-label="Report a problem">
      <label>What is wrong?
        <select value={which} onChange={(e) => setWhich(e.target.value)}>
          <option value="">The story as a whole</option>
          {claims.map((c, i) => <option key={i} value={c}>{c.length > 80 ? c.slice(0, 77) + "…" : c}</option>)}
        </select>
      </label>
      <label>The problem
        <select value={reason} onChange={(e) => setReason(e.target.value)}>
          {["It is not in the source", "It is misleading", "It is out of date", "Something else"].map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>
      <label>What did we miss? (optional)
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={400} />
      </label>
      <div className="actions"><button className="btn">Send report</button><button type="button" className="quiet" onClick={onDone}>Cancel</button></div>
    </form>
  );
}

type Px = { kind: "single" | "sides"; groups: { label: string; points: { text: string; quote: string; source: { name: string; url: string } }[] }[] };
// Other coverage of the same event, built in the background for stories that have sides. Nothing is shown for single-voice stories.
function usePerspectives(url: string, enabled: boolean): Px | null {
  const [px, setPx] = useState<Px | null>(null);
  useEffect(() => {
    if (!url || !enabled) return;
    let dead = false;
    setPx(null);
    (async () => {
      try {
        const g = await (await fetch("/api/perspectives?u=" + encodeURIComponent(url))).json();
        if (g.p) { if (!dead) setPx(g.p); return; }
        const r = await fetch("/api/perspectives", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
        const j = await r.json();
        if (!dead && j.p) setPx(j.p);
      } catch {}
    })();
    return () => { dead = true; };
  }, [url, enabled]);
  return px;
}

// The "what are they saying" heading names whoever is actually quoted in the story.
type Kind = "company" | "person" | "official" | "expert";
const ORG = /\b(inc|corp|corporation|llc|ltd|co|company|labs?|technologies|systems|services|group|bank|ai|cloud|web|network|networks|foundation|university|studios?|motors|airlines|platforms?|software|media)\b/i;
export function kindOf(who: string, from: string): Kind {
  if (/\b(senator|sen|rep|representative|congress\w*|committee|house|senate|secretary|department|commission|regulators?|agency|ftc|doj|sec|court|judge|government|administration|white house|lawmakers|minister|parliament|european|eu)\b/i.test(who)) return "official";
  if (/\b(analysts?|experts?|researchers?|professors?|investors?|economists?|scholars?|advocates?|watchdogs?|union|nonprofit|think tank)\b/i.test(who)) return "expert";
  if (/\b(critics?|users?|customers?|public|people|employees|workers|artists|developers|voters|consumers|commentators)\b/i.test(who)) return "person";
  if (/\b(ceo|cto|cfo|coo|founder|co-founder|chief|president|director|head|engineers?|spokesperson|spokesman|executive|vp|dr)\b/i.test(who)) return "person";
  if (from !== "primary" && !ORG.test(who) && /^[A-Z][a-z'.-]+( [A-Z][a-z'.-]+){1,2}$/.test(who.trim())) return "person";
  return "company";
}
export function sayingHeading(sides: { who: string; from: string }[]): string {
  if (sides.length === 0) return "What are people saying?";
  if (sides.length === 1) {
    let w = sides[0].who.trim().replace(/^(the|a|an)\s+/i, (m) => m.toLowerCase());
    if (/^(NSA|FTC|SEC|DOJ|FBI|CIA|FCC|FDA|EU|UN|NATO|CISA|NIST|EPA|DOD|FAA|NTSB|CFPB)\b/.test(w)) w = "the " + w;
    const plural = /\s(and|&)\s|,/.test(w) || /\b(critics|users|customers|regulators|analysts|officials|lawmakers|researchers|experts|agencies|employees|developers|groups|advocates|investors|senators|authorities|observers|parents|workers|artists|people|opponents|supporters|publishers|creators|scientists|engineers|executives|officers|companies)$/i.test(w);
    return `What ${plural ? "do" : "does"} ${w} say?`;
  }
  const kinds = new Set(sides.map((p) => kindOf(p.who, p.from)));
  if (kinds.size === 1 && kinds.has("company") && sides.length >= 3) return "What does the industry say?";
  const names: Record<Kind, string> = { company: "companies", person: "people", official: "officials", expert: "experts" };
  const parts = (["company", "person", "official", "expert"] as Kind[]).filter((k) => kinds.has(k)).map((k) => names[k]);
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `What are ${list} saying?`;
}

// `inline` = used inside a feed row that already shows the headline, summary and key points.
export default function ContextCard({ card, url, inline = false, extra }: { card: Card; url: string; inline?: boolean; extra?: React.ReactNode }) {
  const [open, setOpen] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);
  const [copied, setCopied] = useState("");
  const favs = useFavs();
  const isFav = !!url && favs.some((f) => f.url === url);
  const sides = [...card.perspectives].sort((a, b) => (a.from === "primary" ? 0 : 1) - (b.from === "primary" ? 0 : 1));
  const rep = card.sources.find((s) => s.kind === "reporting");
  const px = usePerspectives(url, !url.startsWith("local:"));
  const groups = px?.groups ?? [];
  const quoteFor = (term: string) => [...card.how_it_works, ...card.key_points].find((c) => (c.text + c.quote).toLowerCase().includes(term.toLowerCase()))?.quote ?? card.how_it_works[0]?.quote ?? card.summary.quote;

  return (
    <div className={inline ? "card" : "card full"}>
      {!card.approved && (
        <p className="notice" role="note">We checked every quote below against the article itself.</p>
      )}
      {!inline && (
        <div className="sec">
          <h1 className="story">{card.headline}</h1>
          <p className="orig">From {rep?.name}: {card.publisher_headline}</p>
          <h5>The quick take</h5>
          <ClaimLine c={card.summary} card={card} section="short" url={url} terms />
          {card.key_points.map((c, i) => <ClaimLine key={i} c={c} card={card} section="short" url={url} />)}
        </div>
      )}

      {extra}

      {card.how_it_works.length > 0 && (
        <div className="sec">
          <h5>How does it work?</h5>
          {card.how_it_works.map((c, i) => <ClaimLine key={i} c={c} card={card} section="how_it_works" url={url} />)}
          <Simpler url={url} subject="How it works" text={card.how_it_works.map((c) => c.text).join(" ")} quote={card.how_it_works.map((c) => c.quote).join(" ")} />
          {card.jargon.length > 0 && (
            <>
              <div className="chips">
                {card.jargon.map((j) => (
                  <button key={j.term} className="chip" aria-expanded={open === j.term} onClick={() => { setOpen(open === j.term ? null : j.term); log("section_open", { url, section: "jargon", term: j.term }); }}>{j.term}</button>
                ))}
              </div>
              {card.jargon.filter((j) => j.term === open).map((j) => (
                <div key={j.term}>
                  <p className="define"><b>{j.term}:</b> {j.plain}</p>
                  <Simpler url={url} subject={j.term} text={j.plain} quote={quoteFor(j.term)} />
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {groups.length > 0 ? (
        <div className="sec">
          <h5>Where do people stand?</h5>
          {groups.map((g, gi) => (
            <div className="side" key={gi}>
              <b>{g.label}</b>
              {g.points.map((pt, i) => {
                const href = fragmentUrl(pt.source.url, pt.quote);
                return (
                  <div className="claim" key={i}>
                    <p>{pt.text}{href && <a className="tag-from" href={href} target="_blank" rel="noopener noreferrer" title={`Read this in ${pt.source.name}`} aria-label={`Source: ${pt.source.name}. ${pt.text.slice(0, 60)}`} onClick={() => log("claim_opened", { url, section: "perspective_multi" })}>{pt.source.name}</a>}</p>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : sides.length > 0 && (
        <div className="sec">
          <h5>{sayingHeading(sides)}</h5>
          {sides.map((p, i) => (
            <div className="side" key={i}>
              <b>{p.who}{p.from === "primary" && <span className="tag-from">From the company</span>}</b>
              <ClaimLine c={{ text: p.stance, quote: p.quote, from: p.from }} card={card} section="perspective" url={url} />
            </div>
          ))}
        </div>
      )}

      <div className="foot">
        <div className="row2">
          <span className="grow">
            Sources:{" "}
            {card.sources.map((s, i) => (
              <span key={s.url}>{i > 0 && " · "}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>{s.kind === "primary" ? " (company announcement)" : ""}</span>
            ))}
            {[...new Map(groups.flatMap((g) => g.points.map((pt) => pt.source)).filter((o) => !card.sources.some((c) => c.url === o.url)).map((o) => [o.url, o])).values()].map((o) => (
              <span key={o.url}>{" · "}<a href={o.url} target="_blank" rel="noopener noreferrer">{o.name}</a></span>
            ))}
          </span>
          {url && <button className="quiet" aria-pressed={isFav} onClick={() => { const on = toggleFav({ url, title: card.headline, source: rep?.name ?? "", card }); log("favorite", { url, on }); }}>{isFav ? "Saved" : "Save"}</button>}
          {url && <button className="quiet" onClick={async () => { setCopied((await copyShare(url)) ? "Link copied" : "Could not copy"); setTimeout(() => setCopied(""), 2200); }}>{copied || "Share"}</button>}
        </div>
        <div className="row2">
          <span className="grow" />
          {!reporting && <button className="linkbtn dim" onClick={() => setReporting(true)}>Report a problem</button>}
        </div>
        {reporting && <Report card={card} url={url} onDone={() => setReporting(false)} />}
      </div>
    </div>
  );
}
