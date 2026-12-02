"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fragmentUrl, type Card, type Claim } from "@/components/ContextCard";
import { log } from "@/lib/store";

type Section = { heading: string; claims: Claim[]; background: string | null };
type Faq = { question: string; answers: Claim[]; answered: boolean };
type Ex = { sections: Section[]; faq: Faq[] };
type Qa = { q: string; state: "load" | "done" | "err"; answered?: boolean; parts?: Claim[]; background?: string | null; msg?: string };

const LIMIT = 3; // free plan; Plus is planned to allow 5 per story
const BG = "General background · separate from the reporting.";

// Headings that name a topic read better as the question the reader is asking.
const Q: [RegExp, string][] = [
  [/^who this affects\??$/i, "Who does this affect?"],
  [/^what changed( recently)?\??$/i, "What changed recently?"],
  [/^what you can do\??$/i, "What can you do?"],
  [/^what is still unclear\??$/i, "What is still unclear?"],
  [/^how it works\??$/i, "How does it work?"],
];
const asQuestion = (raw: string) => {
  const h = raw.trim().replace(/[.:]+$/, "");
  const known = Q.find(([re]) => re.test(h))?.[1];
  if (known) return known;
  if (h.endsWith("?")) return h;
  let m = h.match(/^how (.+?) (works?)$/i);
  if (m) return `How does ${m[1]} work?`;
  m = h.match(/^(why|when|where|how) (.+?) (was|were|is|are) (.+)$/i);
  if (m) return `${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()} ${m[3].toLowerCase()} ${m[2]} ${m[4]}?`;
  m = h.match(/^what (.+?) (is|are)$/i);
  if (m) return `What ${m[2].toLowerCase()} ${m[1]}?`;
  if (/^(why|how|what|who|whom|whose|when|where|which|is|are|was|were|can|could|does|do|did|will|would|should|has|have)\b/i.test(h)) return h + "?";
  return h;
};

function srcFor(card: Card, c: Claim) {
  const s = card.sources.find((x) => x.kind === c.from) ?? card.sources[card.sources.length - 1];
  return { name: s?.name ?? "", href: fragmentUrl(s?.url ?? "", c.quote) };
}

// Sentences read as a paragraph; each one ends with a numbered link to the passage it comes from.
export function Cited({ claims, card, start }: { claims: Claim[]; card: Card; start: number }) {
  return (
    <p className="cited">
      {claims.map((c, i) => {
        const s = srcFor(card, c);
        return (
          <span key={i}>
            {c.text}
            {s.href && <a className="cite" href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Source ${start + i} in ${s.name}: ${c.text.slice(0, 60)}`} title={`Read in ${s.name}`}>{start + i}</a>}{" "}
          </span>
        );
      })}
    </p>
  );
}

type Suggestion = { q: string; parts: Claim[] };
function Assistant({ url, card, suggestions }: { url: string; card: Card; suggestions: Suggestion[] }) {
  const key = "cl_ask_" + url;
  const [used, setUsed] = useState(0);
  const [q, setQ] = useState("");
  const [log2, setLog2] = useState<Qa[]>([]);
  useEffect(() => { try { setUsed(Number(localStorage.getItem(key) ?? 0)); } catch {} }, [key]);
  const left = LIMIT - used;

  // A suggested question already has a checked answer from the full explainer, so show it directly (no wait, no question used).
  function pick(sg: Suggestion) {
    log("ask_suggestion", { url });
    setLog2((l) => [...l, { q: sg.q, state: "done", answered: true, parts: sg.parts }]);
  }

  async function ask(question: string) {
    const text = question.trim();
    if (text.length < 3 || left <= 0) return;
    setQ("");
    setLog2((l) => [...l, { q: text, state: "load" }]);
    const n = used + 1;
    setUsed(n);
    try { localStorage.setItem(key, String(n)); } catch {}
    log("ask_question", { url, n });
    const upd = (p: Partial<Qa>) => setLog2((l) => l.map((x, i) => (i === l.length - 1 ? { ...x, ...p } : x)));
    try {
      const r = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, question: text }) });
      const j = await r.json();
      if (!r.ok) return upd({ state: "err", msg: j.error === "cap" ? `You have used your ${LIMIT} free questions on this story.` : j.error === "limit" ? "The daily limit has been reached. Try again tomorrow." : "Could not answer that. Try again." });
      upd({ state: "done", answered: j.answered, parts: j.parts, background: j.background });
    } catch { upd({ state: "err", msg: "Could not answer that. Try again." }); }
  }

  return (
    <div className="sec assist">
      <h5>Ask a follow-up</h5>
      <p className="fine" style={{ margin: "0 0 10px" }}>Answers come only from this story&rsquo;s sources, with the passage attached. If they don&rsquo;t cover it, we say so.</p>
      {log2.map((x, i) => (
        <div className="qa" key={i}>
          <p className="qa-q">{x.q}</p>
          {x.state === "load" && <p className="skeleton" role="status" style={{ margin: 0 }}>Checking the sources…</p>}
          {x.state === "err" && <p className="err" style={{ margin: 0 }}>{x.msg}</p>}
          {x.state === "done" && x.answered && x.parts && <Cited claims={x.parts} card={card} start={1} />}
          {x.state === "done" && !x.answered && <p style={{ margin: 0 }}>The sources for this story don&rsquo;t answer that.</p>}
          {x.state === "done" && x.background && <p className="bg"><small>{BG}</small>{x.background}</p>}
        </div>
      ))}
      {left > 0 && log2.length === 0 && suggestions.length > 0 && (
        <div className="chips" role="group" aria-label="Suggested questions">
          {suggestions.map((t) => <button type="button" className="chip" key={t.q} onClick={() => pick(t)}>{t.q}</button>)}
        </div>
      )}
      {left > 0 ? (
        <form className="paste" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
          <input aria-label="Your question about this story" placeholder="Does this affect me?" value={q} maxLength={300} onChange={(e) => setQ(e.target.value)} />
          <button className="btn" disabled={q.trim().length < 3}>Ask</button>
        </form>
      ) : <p className="fine">You have used your {LIMIT} free questions on this story. <Link href="/pricing">Plus is planned to allow 5 per story.</Link></p>}
      {left > 0 && <p className="fine" style={{ margin: "8px 0 0" }}>{left} of {LIMIT} questions left for this story.</p>}
    </div>
  );
}

export default function Explainer({ url, card }: { url: string; card: Card }) {
  const [s, setS] = useState<{ st: "load" | "done" | "err"; ex?: Ex; msg?: string }>({ st: "load" });
  useEffect(() => {
    let dead = false;
    const fail = (code?: string) => !dead && setS((p) => ({ ...p, st: "err", msg: code === "limit" ? "The daily limit has been reached." : "The full picture could not be built for this story." }));
    (async () => {
      try {
        const r = await fetch("/api/explainer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, stream: true }) });
        if (!r.ok) { const j = await r.json().catch(() => ({})); return fail(j.error); }
        if (!(r.headers.get("content-type") ?? "").includes("ndjson")) {
          const j = await r.json();
          if (!dead) { setS({ st: "done", ex: j.explainer }); log("explainer_view", { url }); }
          return;
        }
        // Finished sections arrive one at a time, each already checked against its quotes.
        const reader = r.body!.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let nl;
          while ((nl = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, nl).trim();
            buf = buf.slice(nl + 1);
            if (!line || dead) continue;
            const e = JSON.parse(line);
            if (e.t === "section") setS((p) => ({ st: "load", ex: { sections: [...(p.ex?.sections ?? []).slice(0, e.i), e.section], faq: p.ex?.faq ?? [] } }));
            else if (e.t === "faq") setS((p) => ({ st: "load", ex: { sections: p.ex?.sections ?? [], faq: [...(p.ex?.faq ?? []).slice(0, e.i), e.faq] } }));
            else if (e.t === "done") { setS({ st: "done", ex: e.explainer }); log("explainer_view", { url }); }
            else if (e.t === "error") fail(e.code);
          }
        }
      } catch { fail(); }
    })();
    return () => { dead = true; };
  }, [url]);

  const secStarts: number[] = [];
  const faqStarts: number[] = [];
  if (s.ex) {
    let n = 1;
    for (const sec of s.ex.sections) { secStarts.push(n); n += sec.claims.length; }
    for (const f of s.ex.faq) { faqStarts.push(n); n += f.answers.length; }
  }
  return (
    <>
      <div className="sec">
        <h5>The full picture</h5>
        {s.st === "load" && !s.ex?.sections.length && <p className="skeleton" role="status" style={{ marginTop: 0 }}>Reading the sources…</p>}
        {s.st === "err" && <p className="fine">{s.msg}</p>}
        {s.ex?.sections.map((sec, i) => sec.claims.length === 0 ? null : (
          <section className="xsec" key={i}>
            <h2>{asQuestion(sec.heading)}</h2>
            <Cited claims={sec.claims} card={card} start={secStarts[i]} />
            {sec.background && <p className="bg"><small>{BG}</small>{sec.background}</p>}
          </section>
        ))}
      </div>
      {s.st === "load" && !!s.ex?.sections.length && (
        <div className="skel" role="status" aria-label="More is loading">
          <span className="bar" style={{ height: 22, width: "55%" }} />
          <span className="bar" style={{ height: 14, width: "100%" }} />
          <span className="bar" style={{ height: 14, width: "82%" }} />
        </div>
      )}
      {s.ex && s.ex.faq.some((f) => f.answered) && (
        <div className="sec">
          <h5>Go deeper</h5>
          {s.ex.faq.map((f, i) => !f.answered ? null : (
            <details className="faq" key={i}>
              <summary>{f.question}</summary>
              <Cited claims={f.answers} card={card} start={faqStarts[i]} />
            </details>
          ))}
        </div>
      )}
      <Assistant url={url} card={card} suggestions={(s.ex?.faq ?? []).filter((f) => f.answered && f.answers.length > 0).map((f) => ({ q: f.question, parts: f.answers })).slice(0, 4)} />
    </>
  );
}
