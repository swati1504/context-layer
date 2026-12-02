"use client";
import { lsGet, lsSet, log } from "./store";
import type { SyncState } from "./syncMerge";

// Sync code: a private code that links this browser's saved stories and follows with other devices.
const KEY = "cl_sync";
export const getSyncCode = () => lsGet<string>(KEY, "");
export const unlink = () => { try { localStorage.removeItem(KEY); } catch {} window.dispatchEvent(new Event("cl-sync")); };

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
  const code = getSyncCode();
  if (!code) return false;
  try {
    const r = await fetch("/api/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, state: local() }) });
    if (!r.ok) return false;
    apply((await r.json()).state);
    return true;
  } catch { return false; }
}
export async function createSync(): Promise<string | null> {
  try {
    const r = await fetch("/api/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ state: local() }) });
    if (!r.ok) return null;
    const j = await r.json();
    lsSet(KEY, j.code); window.dispatchEvent(new Event("cl-sync")); log("sync_create");
    return j.code;
  } catch { return null; }
}
export async function joinSync(code: string): Promise<"ok" | "not_found" | "bad_code" | "error"> {
  try {
    const r = await fetch("/api/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, join: true, state: local() }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 404) return "not_found";
    if (r.status === 400) return "bad_code";
    if (!r.ok) return "error";
    lsSet(KEY, j.code); apply(j.state); window.dispatchEvent(new Event("cl-sync")); log("sync_link");
    return "ok";
  } catch { return "error"; }
}

// Keep synced devices current: once on load, and a moment after any change.
let timer: ReturnType<typeof setTimeout> | undefined;
export function startAutoSync() {
  if (!getSyncCode()) return () => {};
  syncNow();
  const later = () => { if (applying) return; clearTimeout(timer); timer = setTimeout(syncNow, 2500); };
  window.addEventListener("cl-favs", later); window.addEventListener("cl-follows", later);
  return () => { window.removeEventListener("cl-favs", later); window.removeEventListener("cl-follows", later); clearTimeout(timer); };
}
