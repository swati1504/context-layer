"use client";
import { useEffect, useState } from "react";
import type { Card } from "@/components/ContextCard";

const get = <T,>(k: string, d: T): T => { try { const s = localStorage.getItem(k); return s ? (JSON.parse(s) as T) : d; } catch { return d; } };
export const lsGet = get;
export const lsSet = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const set = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ---- identity + study mode ----
export function pid(): string {
  let id = get<string>("cl_pid", "");
  if (!id) { id = "u_" + Math.random().toString(36).slice(2, 10); set("cl_pid", id); }
  return id;
}
export function isStudy(): boolean {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get("study") === "1") { sessionStorage.setItem("cl_study", "1"); const p = q.get("p"); if (p) set("cl_pid", "s_" + p); }
    return sessionStorage.getItem("cl_study") === "1";
  } catch { return false; }
}
export function log(event: string, props: Record<string, unknown> = {}) {
  try {
    fetch("/api/log", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ pid: pid(), event, props: { ...props, study: isStudy(), ...(get<string>("cl_internal", "") ? { internal: true } : {}) } }) }).catch(() => {});
  } catch {}
}

// ---- favorites ----
export type Fav = { url: string; title: string; source: string; savedAt: number; card: Card };
export const getFavs = () => get<Fav[]>("cl_favs", []);
const tomb = (k: string, id: string) => { const d = get<Record<string, number>>(k, {}); d[id.toLowerCase()] = Date.now(); set(k, d); };
export function removeFav(url: string) { tomb("cl_favs_del", url); set("cl_favs", getFavs().filter((x) => x.url !== url)); window.dispatchEvent(new Event("cl-favs")); }
export function restoreFav(f: Fav) { set("cl_favs", [f, ...getFavs().filter((x) => x.url !== f.url)]); window.dispatchEvent(new Event("cl-favs")); }
export function toggleFav(f: Omit<Fav, "savedAt">): boolean {
  const all = getFavs();
  const has = all.some((x) => x.url === f.url);
  if (has) tomb("cl_favs_del", f.url);
  set("cl_favs", has ? all.filter((x) => x.url !== f.url) : [{ ...f, savedAt: Date.now() }, ...all]);
  window.dispatchEvent(new Event("cl-favs"));
  return !has;
}
export function useFavs() {
  const [f, setF] = useState<Fav[]>([]);
  useEffect(() => {
    const u = () => setF(getFavs());
    u();
    window.addEventListener("cl-favs", u);
    return () => window.removeEventListener("cl-favs", u);
  }, []);
  return f;
}

// ---- followed companies and topics ----
export const getFollows = () => get<string[]>("cl_follows", []);
export function toggleFollow(name: string): boolean {
  const all = getFollows();
  const has = all.some((x) => x.toLowerCase() === name.toLowerCase());
  if (has) tomb("cl_follows_del", name);
  if (!has) { const o = get<Record<string, number>>("cl_follows_on", {}); o[name.toLowerCase()] = Date.now(); set("cl_follows_on", o); }
  set("cl_follows", has ? all.filter((x) => x.toLowerCase() !== name.toLowerCase()) : [...all, name]);
  window.dispatchEvent(new Event("cl-follows"));
  return !has;
}
export function useFollows() {
  const [f, setF] = useState<string[]>([]);
  useEffect(() => {
    const u = () => setF(getFollows());
    u();
    window.addEventListener("cl-follows", u);
    return () => window.removeEventListener("cl-follows", u);
  }, []);
  return f;
}
const esc2 = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A story is in someone's Following when it names a followed company, or belongs to a followed topic.
export function followHit(follows: string[], text: string, topics: string[] = []): string | null {
  const t = topics.map((x) => x.toLowerCase());
  for (const f of follows) {
    if (t.includes(f.toLowerCase())) return f;
    if (new RegExp(`(^|[^a-z0-9])${esc2(f.trim())}([^a-z0-9]|$)`, "i").test(text)) return f;
  }
  return null;
}

// "ai" -> "AI", "perplexity" -> "Perplexity", "policy and law" -> "Policy and law"
const SMALL = /\b(and|of|the|for|in|on|to|at|with|a|an)\b/;
export const prettyName = (n: string) => {
  const t = n.trim();
  if (t !== t.toLowerCase()) return t;
  if (!t.includes(" ")) return t.length <= 3 ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1);
  // Phrases such as "policy and law" read as a sentence; names such as "jensen huang" read as a title.
  if (SMALL.test(t)) return t[0].toUpperCase() + t.slice(1);
  return t.split(" ").map((w) => (w.length <= 2 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(" ");
};

// ---- when you last read each story (powers "what changed since you last read") ----
const reads = () => get<Record<string, number>>("cl_read", {});
export const getReadAt = (url: string) => reads()[url] ?? 0;
export function markRead(url: string) { const r = reads(); r[url] = Date.now(); const keys = Object.keys(r); if (keys.length > 300) for (const k of keys.sort((a, b) => r[a] - r[b]).slice(0, keys.length - 300)) delete r[k]; set("cl_read", r); }
export const readSince = (f: { url: string; savedAt: number }) => getReadAt(f.url) || f.savedAt;

// ---- free plan usage: 5 pasted links a month (feed stories and shared stories are never counted) ----
export const FREE_LIMIT = 5;
const mk = () => "cl_used_" + new Date().toISOString().slice(0, 7);
export const usedCards = () => get<string[]>(mk(), []);
export function markUsed(url: string) { const u = usedCards(); if (!u.includes(url)) set(mk(), [...u, url]); }
export const atLimit = (url: string) => !usedCards().includes(url) && usedCards().length >= FREE_LIMIT;

// ---- start building a story's full picture early, so it is ready (or nearly) when the reader gets there ----
const warmed = new Set<string>();
export function warmStory(url: string) {
  if (!url || warmed.has(url)) return;
  warmed.add(url);
  fetch("/api/explainer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) }).catch(() => {});
}

// ---- reported claims ----
export const getReported = () => get<string[]>("cl_reported", []);
export function markReported(k: string) { set("cl_reported", [...getReported(), k]); }

// ---- sharing: stories have their own page ----
export const storyLink = (url: string) => `${window.location.origin}/story?u=${encodeURIComponent(url)}`;
export async function copyShare(url: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(storyLink(url)); log("share", { url }); return true; } catch { return false; }
}
