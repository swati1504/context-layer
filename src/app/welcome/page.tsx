import type { Metadata } from "next";
import Link from "next/link";
import Enter from "./Enter";
import Tour, { HeroCard, Scrolly, Reveal, PasteHero } from "./Tour";

export const metadata: Metadata = {
  title: "Context Layer: understand the story, not just the headline",
  description: "Tech news in plain words. Every claim links to the exact passage it came from, and the assistant says so when the sources don't answer you.",
};

const FEATURES: { t: string; s: string; d: string; href?: string }[] = [
  { t: "Paste any link or screenshot", s: "Get the same treatment for any news story, not just ours.", d: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1", href: "/?home=1" },
  { t: "A feed that tells you why", s: "“For you” follows your interests and what you follow. “Latest” shows everything. Every story says why it’s there.", d: "M4 6h16M4 12h10M4 18h6", href: "/?home=1" },
  { t: "This week in tech", s: "Three stories that matter: what changed, who it affects and what to do about it.", d: "M5 5h14v14H5zM5 10h14M9 3v4M15 3v4", href: "/week" },
  { t: "Your stories, on every device", s: "Sign in with Google or an email link and your saved stories and follows come with you.", d: "M4 6h12v9H4zM2 19h16M18 9h3v10h-3z", href: "/saved" },
  { t: "Community discussions", s: "Talk about a story with other readers, under a name you choose.", d: "M4 5h16v11H9l-5 4z", href: "/community" },
  { t: "Private by default", s: "No account needed. Your picks stay in your browser unless you sign in to sync them.", d: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" },
];

function Icon({ d }: { d: string }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

export default function Welcome() {
  return (
    <main className="welcome">
      <section className="w-hero2">
        <div className="w-hero">
        <h1 className="hero">Tech news you can actually follow.</h1>
        <p className="lede">Context Layer explains each story in plain words, shows the exact passage behind every claim, and says so when the sources don’t answer your question.</p>
        <PasteHero />
        <div className="w-cta"><Enter className="btn big sec-btn">Or open today’s feed</Enter><Link className="btn sec-btn big" href="/week">See this week in tech</Link></div>
        <p className="fine w-fine">Free to try. No account needed.</p>
        </div>
        <HeroCard />
      </section>

      <section className="w-problem" aria-label="The problem">
        <Reveal text="Most tech news assumes you already know the story. Context Layer explains it, shows where every claim comes from, and tells you when it changes." />
      </section>

      <section className="w-tour" aria-label="What you get">
        <h2>Here’s how it works</h2>
        <Scrolly />
        <div className="tour-mobile"><Tour /></div>
        <div className="w-mid"><p>Seen enough? Try it on today’s stories.</p><Enter className="btn big">Open today’s feed</Enter></div>
      </section>

      <section className="w-all" aria-label="Everything included">
        <h2>And the rest</h2>
        <ul className="w-grid">
          {FEATURES.map((f) => (
            <li key={f.t}>
              {f.href ? (
                <Link href={f.href} className="w-card">
                  <span className="w-ic"><Icon d={f.d} /></span>
                  <span className="w-tx"><b>{f.t}</b><span>{f.s}</span></span>
                  <span className="w-go" aria-hidden="true">Open</span>
                </Link>
              ) : (
                <div className="w-card">
                  <span className="w-ic"><Icon d={f.d} /></span>
                  <span className="w-tx"><b>{f.t}</b><span>{f.s}</span></span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="w-end">
        <h2>Start with today’s stories</h2>
        <p>Paste any news link to get the same treatment.</p>
        <Enter className="btn big">Open today’s feed</Enter>
        <p className="w-credit">Built by Team 801 in Cornell Tech’s Product Studio. Free today, with a daily limit on new links. Plus, with unlimited links and more questions per story, is coming soon.</p>
      </section>
    </main>
  );
}
