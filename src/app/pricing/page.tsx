import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Pricing – Context Layer" };

export default function Pricing() {
  return (
    <main className="wide-page">
      <header className="plans-head">
        <h1 className="page-title">Simple pricing</h1>
        <p>Start free. Upgrade when you read the news every day.</p>
      </header>
      <div className="plans">
        <section className="plan">
          <h3>Free</h3>
          <div className="price">$0</div>
          <small className="plan-sub">no account needed</small>
          <ul>
            <li>5 pasted links a month, plus every story in the feed</li>
            <li>Source passages attached to every claim</li>
            <li>A feed ranked by your interests, with reasons</li>
            <li>3 follow-up questions per story</li>
            <li>Highlight any text for a plain explanation</li>
            <li>Save stories in this browser</li>
          </ul>
          <Link className="btn sec-btn plan-cta" href="/">Start reading</Link>
        </section>
        <section className="plan feat">
          <h3>Plus</h3>
          <div className="price">$4.99<small> / month</small></div>
          <small className="plan-sub">or $39 a year</small>
          <ul>
            <li>Unlimited pasted links</li>
            <li>5 follow-up questions per story</li>
            <li>Follow companies and topics</li>
            <li>Daily digest of what you follow, in the app <span className="fine">(by email: planned)</span></li>
            <li>Saved history synced across devices</li>
            <li>See what changed since you last read a developing story</li>
          </ul>
          <Link className="btn plan-cta" href="/">Try it free first</Link>
        </section>
        <section className="plan">
          <h3>Classes and teams</h3>
          <div className="price">Built for groups</div>
          <small className="plan-sub">for schools and workplaces</small>
          <ul>
            <li className="soon"><span className="chip">Planned</span>shared reading lists for a class or team, opened from one link with no sign-up</li>
            <li className="soon"><span className="chip">Planned</span>one weekly &ldquo;what changed&rdquo; digest on the topics your group follows</li>
            <li className="soon"><span className="chip">Planned</span>a private discussion on every story, visible only to your group</li>
          </ul>
          <Link className="btn sec-btn plan-cta" href="/">See how it works</Link>
        </section>
      </div>
      <p className="plans-note">Plus is not open yet. This page shows the planned plans for our Product Studio demo, and the upgrade screen is a simulation.</p>
    </main>
  );
}
