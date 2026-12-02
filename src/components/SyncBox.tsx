"use client";
import { useEffect, useState } from "react";
import { createSync, getSyncCode, joinSync, syncNow, unlink } from "@/lib/sync";

export default function SyncBox() {
  const [code, setCode] = useState("");
  const [input, setInput] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { const u = () => setCode(getSyncCode()); u(); window.addEventListener("cl-sync", u); return () => window.removeEventListener("cl-sync", u); }, []);
  async function join() {
    setBusy(true); setMsg("");
    const r = await joinSync(input);
    setBusy(false);
    setMsg(r === "ok" ? "Linked. Your saved stories and follows are now the same on both devices." : r === "not_found" ? "We could not find that code. Check it and try again." : r === "bad_code" ? "That code does not look right. It has 16 letters and numbers." : "Could not link right now. Try again.");
    if (r === "ok") setInput("");
  }
  return (
    <section className="sec syncbox" aria-label="Sync across devices">
      <h5>Use Saved on all your devices</h5>
      {code ? (
        <>
          <p>This browser is linked. Your sync code is <b className="code">{code}</b>. Enter it on another device to see the same saved stories and follows there. Anyone with the code can see them, so keep it private.</p>
          <div className="actions">
            <button className="ghost" disabled={busy} onClick={async () => { setBusy(true); setMsg((await syncNow()) ? "Up to date." : "Could not sync right now."); setBusy(false); }}>Sync now</button>
            <button className="quiet" onClick={() => { unlink(); setMsg("Unlinked. Your saved stories stay in this browser."); }}>Unlink this browser</button>
          </div>
        </>
      ) : (
        <>
          <p>Get a sync code, then enter it on your phone or laptop. Saved stories, follows and what you have read stay the same everywhere. No account needed.</p>
          <div className="actions">
            <button className="btn" disabled={busy} onClick={async () => { setBusy(true); const c = await createSync(); setBusy(false); setMsg(c ? "" : "Could not create a code right now."); }}>Get a sync code</button>
          </div>
          <form className="paste" style={{ marginTop: 12 }} onSubmit={(e) => { e.preventDefault(); join(); }}>
            <input aria-label="Sync code from another device" placeholder="Already have a code? XXXX-XXXX-XXXX-XXXX" value={input} maxLength={24} onChange={(e) => setInput(e.target.value)} autoCapitalize="characters" />
            <button className="btn" disabled={busy || input.replace(/[^a-z0-9]/gi, "").length < 16}>Link</button>
          </form>
        </>
      )}
      {msg && <p className="fine" role="status" style={{ marginTop: 8 }}>{msg}</p>}
    </section>
  );
}
