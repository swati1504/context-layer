"use client";
import { lsGet, lsSet, log } from "./store";
import { getSession, sb } from "./auth";
import type { SyncState } from "./syncMerge";

// Signed-in accounts keep saved stories, follows and read times in step across devices. Whoever acted last wins per item.
const local = (): SyncState => ({
  favs: lsGet("cl_favs", []), favsDel: lsGet("cl_favs_del", {}),
  follows: lsGet("cl_follows", []), followsOn: lsGet("cl_follows_on", {}), followsDel: lsGet("cl_follows_del", {}),
  read: lsGet("cl_read", {}),
  ...(localName() ? { name: localName()! } : {}),
});
function localName(): SyncState["name"] | undefined {
  try {
    const v = localStorage.getItem("cl_name");
    if (!v) return undefined;
    return { v, renamed: localStorage.getItem("cl_renamed") === "1", at: Number(localStorage.getItem("cl_name_at") || 0) };
  } catch { return undefined; }
}
let applying = false;
function apply(s: SyncState) {
  applying = true;
  lsSet("cl_favs", s.favs); lsSet("cl_favs_del", s.favsDel); lsSet("cl_follows", s.follows); lsSet("cl_follows_on", s.followsOn); lsSet("cl_follows_del", s.followsDel); lsSet("cl_read", s.read);
  if (s.name) { try { localStorage.setItem("cl_name", s.name.v); localStorage.setItem("cl_renamed", s.name.renamed ? "1" : ""); localStorage.setItem("cl_name_at", String(s.name.at)); } catch {} window.dispatchEvent(new Event("cl-handle")); }
  window.dispatchEvent(new Event("cl-favs")); window.dispatchEvent(new Event("cl-follows"));
  applying = false;
}

export async function syncNow(): Promise<boolean> {
  const sess = await getSession();
  if (!sess) return false;
  try {
    const r = await fetch("/api/sync", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + sess.access_token }, body: JSON.stringify({ state: local() }) });
    if (!r.ok) return false;
    apply((await r.json()).state);
    window.dispatchEvent(new Event("cl-synced"));
    return true;
  } catch { return false; }
}

// Keep a signed-in browser current: when it signs in or loads, and a moment after any change.
let timer: ReturnType<typeof setTimeout> | undefined;
export function startAutoSync() {
  const client = sb();
  if (!client) return () => {};
  syncNow();
  const { data } = client.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN") { log("sign_in"); setTimeout(syncNow, 0); } });
  const later = () => { if (applying) return; clearTimeout(timer); timer = setTimeout(syncNow, 2500); };
  window.addEventListener("cl-favs", later); window.addEventListener("cl-follows", later); window.addEventListener("cl-handle", later);
  return () => { data.subscription.unsubscribe(); window.removeEventListener("cl-favs", later); window.removeEventListener("cl-follows", later); window.removeEventListener("cl-handle", later); clearTimeout(timer); };
}
