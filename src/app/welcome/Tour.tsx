"use client";
import { useState } from "react";

type Tab = "explain" | "check" | "ask" | "views" | "follow" | "changes";
const TABS: { id: Tab; label: string; title: string; text: string }[] = [
  { id: "explain", label: "Explain", title: "Tap any word you don’t know", text: "Jargon is underlined. Tap it, or highlight any sentence, and get a plain-language explanation grounded in the story you’re reading." },
  { id: "check", label: "Check", title: "Every claim shows its source", text: "Each sentence links to the exact passage in the article. One click opens it, scrolled to those words. If we can’t find the passage, the claim doesn’t appear." },
  { id: "ask", label: "Ask", title: "Ask anything, get an honest answer", text: "Every answer cites the article. When the story doesn’t cover your question, the assistant says so instead of guessing." },
  { id: "views", label: "Compare", title: "See where people stand", text: "For stories people disagree about, see who supports it, who objects and why, each side linked to its own coverage." },
  { id: "follow", label: "Follow", title: "Follow the companies and topics you care about", text: "Follow Apple, OpenAI, chips or privacy. Your feed leans toward them and your Digest gathers the latest in one place." },
  { id: "changes", label: "Catch up", title: "See what changed since you last read", text: "Save a story and we track it. When you come back, you see what’s new, what changed and what’s still unclear." },
];

export default function Tour() {
  const [tab, setTab] = useState<Tab>("explain");
  const t = TABS.find((x) => x.id === tab)!;
  return (
    <div className="tour">
      <div className="tour-tabs" role="tablist" aria-label="What Context Layer does">
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} className={"tour-tab" + (tab === x.id ? " on" : "")} onClick={() => setTab(x.id)}>{x.label}</button>
        ))}
      </div>
      <div className="tour-body" role="tabpanel">
        <div className="tour-copy">
          <h3>{t.title}</h3>
          <p>{t.text}</p>
        </div>
        <div className="tour-stage" key={tab}>
          {tab === "explain" && <Explain />}
          {tab === "check" && <Check />}
          {tab === "ask" && <Ask />}
          {tab === "views" && <Views />}
          {tab === "follow" && <Follow />}
          {tab === "changes" && <Changes />}
          <p className="tour-note">Try it. Example only, not from a real story.</p>
        </div>
      </div>
    </div>
  );
}

function Explain() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="st-line">The company will use <button className="term" aria-expanded={open} onClick={() => setOpen(!open)}>federated learning</button> to train on customer data.</p>
      {open ? <p className="st-pop"><b>federated learning:</b> training a model on many devices without collecting their raw data in one place.</p> : <p className="st-hint">Tap the underlined words.</p>}
    </div>
  );
}

function Check() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="st-line">Customers who do not opt out by March 3 will have their backups used to train the company’s models <button className="cite" aria-expanded={open} onClick={() => setOpen(!open)}>1</button></p>
      {open ? <p className="passage">“<mark>Customers who do not opt out by March 3 will have their backups scanned and used to train the company's models.</mark>” <span className="st-src">from the article</span></p> : <p className="st-hint">Tap the 1 to see the passage.</p>}
    </div>
  );
}

function Ask() {
  const [q, setQ] = useState<0 | 1 | null>(null);
  return (
    <div>
      <div className="st-qs">
        <button className={"st-q" + (q === 0 ? " on" : "")} onClick={() => setQ(0)}>Can I opt out?</button>
        <button className={"st-q" + (q === 1 ? " on" : "")} onClick={() => setQ(1)}>What is the Work tab?</button>
      </div>
      {q === 0 && <p className="st-ans">Yes, by March 3 in your account settings <span className="cite">1</span></p>}
      {q === 1 && <p className="st-ans st-no">The story doesn’t say, so we can’t answer that.</p>}
      {q === null && <p className="st-hint">Pick a question.</p>}
    </div>
  );
}

function Views() {
  const rows = [
    { who: "Privacy groups", say: "Opting out should be the default, not the exception.", tone: "against" },
    { who: "The company", say: "Training on backups makes search and recovery better.", tone: "for" },
    { who: "Analysts", say: "The real test is how easy the opt-out is to find.", tone: "mid" },
  ];
  return (
    <div className="st-views">
      <p className="q">Where do people stand?</p>
      {rows.map((r) => (
        <div key={r.who} className={"st-row " + r.tone}><b>{r.who}</b><span>{r.say}</span></div>
      ))}
    </div>
  );
}

function Follow() {
  const all = ["OpenAI", "Apple", "Chips", "Privacy"];
  const [on, setOn] = useState<string[]>(["OpenAI"]);
  const flip = (x: string) => setOn((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]));
  return (
    <div>
      <div className="st-chips">
        {all.map((x) => <button key={x} className={"st-chip" + (on.includes(x) ? " on" : "")} aria-pressed={on.includes(x)} onClick={() => flip(x)}>{on.includes(x) ? "Following " : "Follow "}{x}</button>)}
      </div>
      <p className="st-ans">{on.length === 0 ? "Follow something to start your Digest." : `Your Digest is tracking ${on.length} ${on.length === 1 ? "topic" : "topics"}: ${on.join(", ")}.`}</p>
    </div>
  );
}

function Changes() {
  const [seen, setSeen] = useState(false);
  return (
    <div>
      <p className="st-line"><b>Backup training policy</b> <span className="reason">Saved</span></p>
      {seen ? (
        <p className="st-ans"><span className="st-badge">Changed</span> The opt-out deadline moved from March 3 to March 17.</p>
      ) : (
        <button className="btn sec-btn" onClick={() => setSeen(true)}>You’re back. What changed?</button>
      )}
    </div>
  );
}
