"use client";
import { lsGet, lsSet, log } from "./store";
import { getSession, sb } from "./auth";
import type { SyncState } from "./syncMerge";

// Signed-in accounts keep saved stories, follows and read times in step across devices. Whoever acted last wins per item.
const local = (): SyncState => ({
  favs: lsGet("cl_favs", []), favsDel: lsGet("cl_favs_del", {}),
  follows: lsGet("cl_follows", []), followsOn: lsGet("cl_follows_on", {}), followsDel: lsGet("cl_follows_del", {}),
  read: lsGet("cl_read", {}),
});
let applying = false;
function apply(s: SyncState) {
  applying = true;
  lsSet("cl_favs", s.favs); lsSet("cl_favs_del", s.favsDel); lsSet("cl_follows", s.follows); lsSet("cl_follows_on", s.followsOn); lsSet("cl_follows_del", s.followsDel); lsSet("cl_read", s.read);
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
  window.addEventListener("cl-favs", later); window.addEventListener("cl-follows", later);
  return () => { data.subscription.unsubscribe(); window.removeEventListener("cl-favs", later); window.removeEventListener("cl-follows", later); clearTimeout(timer); };
}
