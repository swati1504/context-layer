"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ContextCard, { factsOf, type Card } from "@/components/ContextCard";
import Explainable from "@/components/Explainable";
import Explainer from "@/components/Explainer";
import StoryImage from "@/components/StoryImage";
import { ShareIcon } from "@/components/FeedBits";
import FollowChips from "@/components/FollowChips";
import SinceRead from "@/components/SinceRead";
import Related from "@/components/Related";
import Discussion from "@/components/Discussion";
import { addHistory } from "@/lib/profile";
import { log, warmStory } from "@/lib/store";

const MSG: Record<string, string> = {
  blocked: "We could not open the original page. It may sit behind a paywall or block automated readers.",
  too_short: "We could not read enough of that page to build the story.",
  bad_url: "That link does not look right.",
  limit: "The daily card limit has been reached. Try again tomorrow.",
};

export default function Story() {
  const [state, setState] = useState<{ s: "load" | "done" | "err"; card?: Card; msg?: string; local?: boolean }>({ s: "load" });
  const [url, setUrl] = useState("");
  const search = useSearchParams().toString(); // a related story changes ?u= without reloading the page, so re-run when it changes
  useEffect(() => {
    setState({ s: "load" });
    window.scrollTo(0, 0);
    const q = new URLSearchParams(window.location.search);
    const local = q.get("c");
    if (local) {
      try {
        const card = JSON.parse(sessionStorage.getItem("cl_local_" + local) ?? "null");
        if (card) { addHistory(card.tags); setState({ s: "done", card, local: true }); return; }
      } catch {}
      setState({ s: "err", msg: "That result is no longer available in this tab. Upload the screenshot again." });
      return;
    }
    const u = q.get("u") ?? "";
    setUrl(u);
    if (!u) { setState({ s: "err", msg: "No story link was given." }); return; }
    log("get_context_click", { url: u, via: "share" });
    warmStory(u); // the full picture builds while the card loads
    fetch("/api/card", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: u }) })
      .then(async (r) => ({ ok: r.ok, j: await r.json() }))
      .then(({ ok, j }) => {
        if (!ok) return setState({ s: "err", msg: MSG[j.error] ?? "Something went wrong building the story." });
        addHistory(j.card.tags);
        setState({ s: "done", card: j.card });
      })
      .catch(() => setState({ s: "err", msg: "Something went wrong building the story." }));
  }, [search]);
  return (
    <main className="narrow" style={{ paddingTop: 36 }}>
      <div className="storytop">
        <p className="fine" style={{ margin: 0 }}><Link href="/">← Back to today’s news</Link></p>
        {state.s === "done" && state.card && !state.local && <ShareIcon url={url} title={state.card.headline} label="Share this story" />}
      </div>
      {state.s === "load" && <p className="skeleton" role="status">Reading the article and checking every quote. This takes about 15 seconds.</p>}
      {state.s === "err" && <p className="err" role="alert">{state.msg} <Link href="/">Go to the feed</Link></p>}
      {state.s === "done" && state.card && !state.local && <div style={{ marginBottom: 20 }}><StoryImage size="hero" seed={url} text={state.card.headline + " " + state.card.summary.text} /></div>}
      {state.s === "done" && state.card && !state.local && url && <SinceRead url={url} />}
      {state.s === "done" && state.card && !state.local && <FollowChips tags={state.card.tags} />}
      {state.s === "done" && state.card && (
        <Explainable facts={factsOf(state.card)} headline={state.card.headline} url={url}>
          <ContextCard card={state.card} url={url} extra={state.local ? undefined : <Explainer url={url} card={state.card} />} />
        </Explainable>
      )}
      {state.s === "done" && state.card && !state.local && <Discussion url={url} title={state.card.headline} />}
      {state.s === "done" && state.card && !state.local && <Related url={url} title={state.card.publisher_headline} tags={state.card.tags} />}
    </main>
  );
}
