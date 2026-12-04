import { z } from "zod";
import { llmJson } from "./llm";
import { quoteExists } from "./verify";
import { datesOk, supportCheck } from "./card";
import { fetchArticle, type Article } from "./fetchArticle";
import { demoUpdates } from "./demo";
import { lookupCard } from "./cardService";
import { getCachedCard, saveCard } from "./supabase";
import { takeBudget } from "./budget";
import { coverageCandidates, niceName } from "./perspectives";

// "What changed since you last read this?" We keep a snapshot of each story the first time anyone reads it, re-check it
// at most every few hours, and record each real change with the passage it comes from. A reader is shown only the
// changes dated after the last time they opened the story.
export type UpdateItem = { kind: "new" | "changed" | "unclear"; text: string; quote: string; source: { name: string; url: string } };
export type UpdateEntry = { at: number; items: UpdateItem[] };
export type Updates = { rev: 1; firstSeen: number; checkedAt: number; hash: string; base: string; seen: string[]; entries: UpdateEntry[] };

const key = (url: string) => "u1:" + url;
const mem = new Map<string, Updates>();
const inflight = new Map<string, Promise<Updates | null>>();
const STALE = 3 * 3600_000;
const isU = (c: unknown): c is Updates => (c as { rev?: number } | null)?.rev === 1 && Array.isArray((c as Updates).entries);

const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const sentences = (t: string) => t.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 40);

export async function lookupUpdates(url: string): Promise<Updates | null> {
  const d = demoUpdates(url);
  if (d) return d;
  const m = mem.get(url);
  if (m) return m;
  const s = await getCachedCard(key(url));
  if (isU(s)) { mem.set(url, s); return s; }
  return null;
}

// What a reader sees: only entries after their last visit, newest first, and a flag for whether a check is due.
export function since(u: Updates | null, at: number) {
  const all = !!(u as { demo?: boolean } | null)?.demo;
  const entries = (u?.entries ?? []).filter((e) => (all || e.at > at) && e.items.length).sort((a, b) => b.at - a.at);
  return { entries, count: entries.reduce((n, e) => n + e.items.length, 0), checkedAt: u?.checkedAt ?? 0 };
}
export const isStale = (u: Updates | null) => !u || Date.now() - u.checkedAt > STALE;

const Raw = z.object({ items: z.array(z.object({ kind: z.enum(["new", "changed", "unclear"]), text: z.string(), quote: z.string(), source: z.number() })) });
const schema = { type: "object", additionalProperties: false, required: ["items"], properties: { items: { type: "array", items: { type: "object", additionalProperties: false, required: ["kind", "text", "quote", "source"], properties: { kind: { type: "string", enum: ["new", "changed", "unclear"] }, text: { type: "string" }, quote: { type: "string" }, source: { type: "number" } } } } } };
const SYSTEM = `You help a reader who already read a tech news story catch up on a developing story, with no tech background. You get WHAT THE READER ALREADY SAW (the earlier article), then numbered sources that are newer: updated text of the same article and/or newer coverage of the same event.
Report only what is genuinely different from what the reader saw. Each item has:
- kind: "new" (a development, fact, figure or reaction the reader was not told), "changed" (something the reader was told that has since been corrected, revised or reversed; say what it was and what it is now), or "unclear" (a question or detail the earlier article left open that is still unresolved or newly disputed).
- text: ONE plain sentence, attributed to who says it ("Anthropic now says...", "Regulators said on Tuesday..."). Never state a claim as fact that a source only attributes to someone.
- quote: an EXACT verbatim passage (20-200 characters) copied from the source it comes from, which fully supports the sentence including who said it, timing and scope.
- source: the number of that source.
Skip anything the reader already saw, rewording, background, and sources that are not about the same event. Return at most 5 items, most important first. If nothing meaningful changed, return an empty list. Use only the provided texts.`;

async function fetchSafe(u: string, o: { withPrimary?: boolean; fresh?: boolean }): Promise<Article | null> {
  try { return await fetchArticle(u, o); } catch { return null; }
}

async function build(url: string): Promise<Updates | null> {
  const prev = await lookupUpdates(url);
  const art = await fetchSafe(url, { withPrimary: false, fresh: true });
  const now = Date.now();
  if (!art) return prev; // keep what we have; try again later
  if (!prev) return { rev: 1, firstSeen: now, checkedAt: now, hash: hash(art.text), base: art.text.slice(0, 14000), seen: [], entries: [] };

  const next: Updates = { ...prev, checkedAt: now };
  const srcs: { name: string; url: string; text: string }[] = [];

  // 1) the article itself: keep only the sentences that were not there before
  if (hash(art.text) !== prev.hash) {
    const known = new Set(sentences(prev.base).map(norm));
    const fresh = sentences(art.text).filter((s) => !known.has(norm(s)));
    if (fresh.join(" ").length > 120) srcs.push({ name: art.sourceName, url, text: fresh.join("\n").slice(0, 5000) });
    next.hash = hash(art.text);
    next.base = art.text.slice(0, 14000);
  }

  // 2) coverage published since the last check that we have not read yet
  const card = await lookupCard(url).catch(() => null);
  if (card) {
    const cands = (await coverageCandidates(url, [card.publisher_headline, card.headline], false).catch(() => []))
      .filter((c) => c.pub > prev.firstSeen - 3600_000 && !prev.seen.includes(c.url)).slice(0, 3);
    const got = await Promise.all(cands.map((c) => fetchSafe(c.url, { withPrimary: false })));
    got.forEach((a, i) => { if (a && a.text.length > 800) { srcs.push({ name: a.sourceName, url: a.url, text: a.text.slice(0, 5000) }); next.seen = [...next.seen, cands[i].url].slice(-30); } });
  }

  if (!srcs.length || !takeBudget()) { return next; }
  const user = `WHAT THE READER ALREADY SAW (earlier article):\n${prev.base.slice(0, 7000)}\n\n=====\n\n` + srcs.map((s, i) => `SOURCE ${i} (${s.name}):\n${s.text}`).join("\n\n---\n\n");
  const r = await llmJson({ system: SYSTEM, user, schemaName: "story_updates", schema });
  const raw = Raw.parse(r.json);
  const cands = raw.items.filter((p) => srcs[p.source] && quoteExists(srcs[p.source].text, p.quote) && datesOk(p.text, p.quote));
  const { bad } = await supportCheck(cands.map((c) => ({ t: c.text, q: c.quote })));
  const items: UpdateItem[] = cands.filter((_, i) => !bad.has(i)).map((c) => ({ kind: c.kind, text: c.text.trim(), quote: c.quote, source: { name: niceName(srcs[c.source].name, srcs[c.source].url), url: srcs[c.source].url } }));
  if (items.length) next.entries = [...next.entries, { at: now, items }].slice(-8);
  return next;
}

export function checkUpdates(url: string): Promise<Updates | null> {
  const d = demoUpdates(url);
  if (d) return Promise.resolve(d);
  const running = inflight.get(url);
  if (running) return running;
  const p = (async () => {
    const prev = await lookupUpdates(url);
    if (prev && !isStale(prev)) return prev;
    const out = await build(url);
    if (out) { mem.set(url, out); await saveCard(key(url), out); }
    return out;
  })().finally(() => inflight.delete(url));
  inflight.set(url, p);
  return p;
}
