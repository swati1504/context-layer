import type { Metadata } from "next";
import Link from "next/link";
import Enter from "./Enter";
import Tour from "./Tour";

export const metadata: Metadata = {
  title: "Context Layer: understand the story, not just the headline",
  description: "Tech news in plain words. Every claim links to the exact passage it came from, and the assistant says so when the sources don't answer you.",
};

export default function Welcome() {
  return (
    <main className="welcome">
      <section className="w-hero">
        <h1 className="hero">Tech news you can actually follow.</h1>
        <p className="lede">Context Layer explains each story in plain words, shows the exact passage behind every claim, and says so when the sources don’t answer your question.</p>
        <div className="w-cta"><Enter className="btn big">Open today’s feed</Enter><Link className="btn sec-btn big" href="/week">See this week in tech</Link></div>
        <p className="fine w-fine">Free. No account needed.</p>
      </section>

      <section className="w-problem" aria-label="The problem">
        <h2>Tech news assumes you already know the story.</h2>
        <div className="w-pairs">
          <div className="w-pair"><p className="w-bad">“Federated learning”, “inference”, “Series C”. Nobody explains them.</p><p className="w-good">Jargon is underlined and explained in plain words, right where you are.</p></div>
          <div className="w-pair"><p className="w-bad">Big claims, and no way to tell where they came from.</p><p className="w-good">Every claim links to the exact passage in the article.</p></div>
          <div className="w-pair"><p className="w-bad">One outlet, one angle, and you can’t tell what’s missing.</p><p className="w-good">See where people stand, with each side linked to its coverage.</p></div>
          <div className="w-pair"><p className="w-bad">A story you read last week has moved on, and you missed it.</p><p className="w-good">Come back and see what changed since you last read it.</p></div>
        </div>
      </section>

      <section className="w-tour" aria-label="What you get">
        <h2>Try it right here</h2>
        <Tour />
      </section>

      <section className="w-all" aria-label="Everything included">
        <h2>Everything in one place</h2>
        <ul className="w-grid">
          <li><b>Paste any link or screenshot</b><span>Get the same treatment for any news story, not just ours.</span></li>
          <li><b>A feed that tells you why</b><span>“For you” follows your interests and what you follow. “Latest” shows everything. Every story says why it’s there.</span></li>
          <li><b>This week in tech</b><span>Three stories that matter: what changed, who it affects and what to do about it.</span></li>
          <li><b>Your Digest</b><span>The latest on the companies and topics you follow, in one page.</span></li>
          <li><b>Saved stories that keep up</b><span>Saving a story also tracks it, so you see what changed when you return.</span></li>
          <li><b>All your devices</b><span>Sign in with Google or an email link and your saved stories follow you.</span></li>
          <li><b>Community discussions</b><span>Talk about a story with other readers, under a name you choose.</span></li>
          <li><b>Private by default</b><span>No account needed. Your picks stay in your browser unless you sign in to sync them.</span></li>
        </ul>
      </section>

      <section className="w-end">
        <h2>Start with today’s stories</h2>
        <p>Paste any news link to get the same treatment.</p>
        <Enter className="btn big">Open today’s feed</Enter>
      </section>
    </main>
  );
}
