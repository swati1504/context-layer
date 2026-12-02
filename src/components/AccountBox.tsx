"use client";
import { useEffect, useState } from "react";
import { authEnabled, emailLink, getSession, sb, signInGoogle, signOut } from "@/lib/auth";
import { syncNow } from "@/lib/sync";

export default function AccountBox({ showSignedIn = false }: { showSignedIn?: boolean }) {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [input, setInput] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    getSession().then((s) => setEmail(s?.user.email ?? null));
    const sub = sb()?.auth.onAuthStateChange((_e, s) => setEmail(s?.user.email ?? null));
    return () => sub?.data.subscription.unsubscribe();
  }, []);
  if (!authEnabled || email === undefined) return null;
  if (email && !showSignedIn) return null;

  async function send() {
    setBusy(true); setMsg("");
    const r = await emailLink(input);
    setBusy(false);
    setMsg(r === "sent" ? "Check your email. We sent you a link to sign in." : r === "bad_email" ? "That email does not look right." : "Could not send the link right now. Try again.");
  }
  return (
    <section className="acct" aria-label="Sign in">
      {email ? (
        <>
          <h5>You are signed in</h5>
          <p>Signed in as <b>{email}</b>. Your saved stories and follows are the same on every device where you sign in.</p>
          <div className="actions">
            <button className="ghost" disabled={busy} onClick={async () => { setBusy(true); setMsg((await syncNow()) ? "Up to date." : "Could not sync right now."); setBusy(false); }}>Sync now</button>
            <button className="quiet" onClick={async () => { await signOut(); setMsg(""); }}>Sign out</button>
          </div>
        </>
      ) : (
        <>
          <h5>Keep your saved stories on all your devices</h5>
          <p>Sign in to see your saved stories and follows on your phone and laptop. Reading stays free without an account.</p>
          <button type="button" className="gbtn" disabled={busy} onClick={() => signInGoogle()}>
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
            Continue with Google
          </button>
          <p className="or"><span>or use your email</span></p>
          <form className="paste" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input type="email" aria-label="Your email" placeholder="you@example.com" value={input} autoComplete="email" onChange={(e) => setInput(e.target.value)} />
            <button className="btn" disabled={busy || input.trim().length < 5}>Email me a link</button>
          </form>
          <p className="fine" style={{ margin: "10px 0 0" }}>We only store your email, your saved stories and your follows.</p>
        </>
      )}
      {msg && <p className="fine" role="status" style={{ marginTop: 8 }}>{msg}</p>}
    </section>
  );
}
