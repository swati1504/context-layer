import { z } from "zod";
import { demoPerspectives } from "./demo";
import { llmJson } from "./llm";
import { quoteExists } from "./verify";
import { datesOk, supportCheck } from "./card";
import { fetchArticle, type Article } from "./fetchArticle";
import { getFeed } from "./feed";
import { lookupSource } from "./sources";
import { lookupCard, LimitError } from "./cardService";
import { getCachedCard, saveCard } from "./supabase";
import { takeBudget } from "./budget";

// Multi-source perspectives. The AI first labels a story as a single voice (a plain announcement) or one with sides.
// Only stories with sides get other coverage of the same event read and compared. The label itself is never shown to readers.
export type Point = { text: string; quote: string; source: { name: string; url: string } };
export type Group = { label: string; points: Point[] };
export type Perspectives = { rev: 1; kind: "single" | "sides"; groups: Group[]; outlets: string[]; dbg?: Record<string, unknown> };

const key = (url: string) => "p5:" + url;
const mem = new Map<string, Perspectives>();
const inflight = new Map<string, Promise<Perspectives | null>>();
const isP = (c: unknown): c is Perspectives => (c as { rev?: number } | null)?.rev === 1 && Array.isArray((c as Perspectives).groups);

export async function lookupPerspectives(url: string): Promise<Perspectives | null> {
  const d = demoPerspectives(url);
  if (d) return d;
  const m = mem.get(url);
  if (m) return m;
  const s = await getCachedCard(key(url));
  if (isP(s)) { mem.set(url, s); return s; }
  return null;
}

// ---------- step 1: is this a story with sides? ----------
const KindOut = z.object({ has_sides: z.boolean() });
const kindSchema = { type: "object", additionalProperties: false, required: ["has_sides"], properties: { has_sides: { type: "boolean" } } };
const KIND_SYSTEM = `You label a tech news story. Answer has_sides=true when reasonable people or groups would react to it differently: a product or model release that some will praise and others will criticize, a regulation or government action, a lawsuit, a dispute, layoffs, a safety, privacy or security controversy, a contested deal, a high-stakes policy change. Answer has_sides=false for plain announcements and updates with one natural voice: a funding round, a minor feature or app update, a hire, a partnership, a straightforward launch with nothing contested.`;

// ---------- step 2: find other coverage of the same event ----------
const STOP = new Set(["the", "a", "an", "to", "of", "in", "for", "and", "on", "is", "its", "it", "as", "at", "by", "with", "from", "that", "this", "new", "says", "will", "are", "be", "how", "what", "why", "may", "could", "after", "over", "into"]);
const words = (t: string) => new Set(t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));
function related(a: Set<string>, b: Set<string>) {
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n >= 3 && n / Math.min(a.size, b.size) >= 0.45;
}
function looselyRelated(a: Set<string>, b: Set<string>) {
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n >= 2 && n / Math.min(a.size, b.size) >= 0.3;
}
export const hostOf = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const strip = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, " ").trim();
const NAMES: Record<string, string> = { "bloomberg.com": "Bloomberg", "news.bloomberglaw.com": "Bloomberg Law", "nytimes.com": "The New York Times", "wsj.com": "The Wall Street Journal", "washingtonpost.com": "The Washington Post", "ft.com": "Financial Times", "theguardian.com": "The Guardian", "bbc.com": "BBC", "bbc.co.uk": "BBC", "axios.com": "Axios", "politico.com": "Politico", "theinformation.com": "The Information", "engadget.com": "Engadget", "zdnet.com": "ZDNet", "venturebeat.com": "VentureBeat", "forbes.com": "Forbes", "businessinsider.com": "Business Insider", "9to5mac.com": "9to5Mac", "9to5google.com": "9to5Google", "cnet.com": "CNET", "theregister.com": "The Register", "semafor.com": "Semafor", "fortune.com": "Fortune", "nbcnews.com": "NBC News", "cbsnews.com": "CBS News", "abcnews.go.com": "ABC News", "npr.org": "NPR", "time.com": "TIME", "gizmodo.com": "Gizmodo", "mashable.com": "Mashable", "techradar.com": "TechRadar", "pcmag.com": "PCMag", "tomsguide.com": "Tom's Guide", "thenextweb.com": "The Next Web", "siliconangle.com": "SiliconANGLE", "geekwire.com": "GeekWire" };
export const niceName = (name: string, url: string) => {
  const h = hostOf(url);
  if (NAMES[h]) return NAMES[h];
  if (name !== h && !name.includes(".")) return name; // already a proper outlet name
  const base = h.replace(/^(www|news|m|amp)\./, "").split(".").slice(0, -1).join(".") || h;
  return base.charAt(0).toUpperCase() + base.slice(1);
};
const noOutlet = (h: string) => h.replace(/\s+[-–—|]\s+[^-–—|]{2,40}$/, "").trim();

export type Candidate = { url: string; pub: number };
export async function coverageCandidates(url: string, titles: string[], reaction = true): Promise<Candidate[]> {
  const mine = hostOf(url);
  const ref = titles.map(words);
  const cands: { url: string; approved: boolean; score: number; pub: number }[] = [];
  const seenUrl = new Set<string>();
  const add = (u: string, title: string, loose: boolean, pub = 0) => {
    if (!/^https?:\/\//.test(u) || hostOf(u) === mine || u === url || seenUrl.has(u)) return;
    const w = words(title);
    if (!ref.some((r) => (loose ? looselyRelated(r, w) : related(r, w)))) return;
    seenUrl.add(u);
    cands.push({ url: u, pub, approved: !!lookupSource(u), score: Math.max(...ref.map((r) => [...r].filter((x) => w.has(x)).length)) });
  };
  try { for (const it of await getFeed()) add(it.url, it.title, false, +new Date(it.published) || 0); } catch {}
  // The same event from other outlets, then reaction pieces: criticism, analysts and reviews.
  const base = noOutlet(titles[0]);
  const queries: [string, boolean][] = [[titles[0], false], [titles[1], false], ...(reaction ? ([[`${base} criticism concerns limitations`, true], [`${base} analysts experts react`, true]] as [string, boolean][]) : [])];
  const results = await Promise.allSettled(queries.map(async ([q, loose]) => {
    const res = await fetch(`https://www.bing.com/news/search?q=${encodeURIComponent(noOutlet(q))}&format=rss`, { headers: { "user-agent": "Mozilla/5.0 (compatible; ContextLayerBot/0.1)" }, signal: AbortSignal.timeout(8000), next: { revalidate: 3600 } });
    if (!res.ok) return [] as { u: string; title: string; loose: boolean; pub: number }[];
    const xml = await res.text();
    const out: { u: string; title: string; loose: boolean; pub: number }[] = [];
    for (const b of xml.match(/<item[\s\S]*?<\/item>/gi) ?? []) {
      const title = strip(b.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
      let u = strip(b.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1] ?? "");
      try { const t = new URL(u).searchParams.get("url"); if (t) u = t; } catch {}
      out.push({ u, title: noOutlet(title), loose, pub: +new Date(strip(b.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] ?? "")) || 0 });
    }
    return out;
  }));
  for (const r of results) if (r.status === "fulfilled") for (const x of r.value) add(x.u, x.title, x.loose, x.pub);
  cands.sort((a, b) => Number(b.approved) - Number(a.approved) || b.score - a.score);
  const seen = new Set<string>();
  return cands.filter((c) => { const h = hostOf(c.url); if (seen.has(h)) return false; seen.add(h); return true; }).slice(0, 6).map((c) => ({ url: c.url, pub: c.pub }));
}

// ---------- step 3: read them together and pull out who says what ----------
const Raw = z.object({
  same_event: z.array(z.boolean()),
  groups: z.array(z.object({ label: z.string(), points: z.array(z.object({ text: z.string(), quote: z.string(), source: z.number() })) })),
});
const schema = {
  type: "object", additionalProperties: false, required: ["same_event", "groups"],
  properties: {
    same_event: { type: "array", items: { type: "boolean" } },
    groups: { type: "array", items: { type: "object", additionalProperties: false, required: ["label", "points"], properties: { label: { type: "string" }, points: { type: "array", items: { type: "object", additionalProperties: false, required: ["text", "quote", "source"], properties: { text: { type: "string" }, quote: { type: "string" }, source: { type: "number" } } } } } } },
  },
};
const SYSTEM = `You compare how different sources cover the SAME tech news event, for a reader with no tech background. You get numbered sources: SOURCE 0 is the main article; the others are other coverage that may or may not be about the same event.
Rules:
- same_event: one boolean per source, in order. true only if that source reports the very same event (not just the same company or topic). Ignore sources that are false.
- groups: 2-4 groups, one per DIFFERENT viewpoint or party, each with a short label of at most 4 words naming who holds it or what they argue, for example "Supporters", "Critics", "Rivals", "Senate Republicans", "The company", "Analysts", "Regulators". A group is a stance or a party, NOT a topic or theme. Two groups must disagree, differ in what they emphasize, or come from different parties. What a company or official claims about itself is one group; what a source reports as limits, caveats, doubts, trade-offs, missing details, rival claims, independent test results or criticism is a different group, even if the same article contains both. If the sources only repeat the same facts and nobody argues a different view, return an empty groups list. Never invent a viewpoint or balance for its own sake, and never split one shared fact into two groups.
- Each group has 1-3 points. A point is ONE plain sentence that says who holds the view ("Critics say...", "Anthropic says...", "Analysts at Gartner say..."), plus "quote": an EXACT, verbatim passage (20-200 characters) copied from the source it comes from, and "source": that source's number.
- A point must be fully supported by its quote, including who said it, timing, scope and certainty. Attribute opinions to the people or groups who hold them; never state an opinion as fact. Use only the provided texts.
- Prefer points from different sources so the reader sees real variety.`;

async function build(url: string): Promise<Perspectives | null> {
  const dbg: Record<string, unknown> = {};
  const card = await lookupCard(url);
  if (!card) return null;
  if (!takeBudget()) throw new LimitError("limit");

  const k = await llmJson({ system: KIND_SYSTEM, user: `Headline: ${card.headline}\nSummary: ${card.summary.text}\n${card.key_points.map((c) => "- " + c.text).join("\n")}`, schemaName: "story_kind", schema: kindSchema });
  if (!KindOut.parse(k.json).has_sides) return { rev: 1, kind: "single", groups: [], outlets: [] };

  const urls = (await coverageCandidates(url, [card.publisher_headline, card.headline])).map((c) => c.url);
  if (dbg) dbg.found = urls.map(hostOf);
  const main = await fetchArticle(url, { withPrimary: true });
  const others: Article[] = [];
  const got = await Promise.allSettled(urls.map((u) => fetchArticle(u, { withPrimary: false })));
  for (const g of got) if (g.status === "fulfilled" && g.value.text.length > 800 && others.length < 4) others.push(g.value);
  if (dbg) dbg.fetched = got.map((g, i) => hostOf(urls[i]) + ":" + (g.status === "fulfilled" ? "ok" : String((g as PromiseRejectedResult).reason).slice(0, 40)));

  // Source 0 is the main article, then the company's own announcement if there is one, then the other coverage.
  const srcs: { name: string; url: string; text: string }[] = [{ name: main.sourceName, url: main.url, text: main.text }];
  if (main.primary) srcs.push({ name: main.primary.name, url: main.primary.url, text: main.primary.text });
  for (const o of others) srcs.push({ name: o.sourceName, url: o.url, text: o.text });
  if (srcs.length < 2) return { rev: 1, kind: "sides", groups: [], outlets: [], dbg };

  const user = srcs.map((s, i) => `SOURCE ${i} (${s.name}):\n${s.text.slice(0, i === 0 ? 10000 : 6000)}`).join("\n\n---\n\n");
  const r = await llmJson({ system: SYSTEM, user, schemaName: "perspectives", schema });
  const raw = Raw.parse(r.json);
  if (dbg) { dbg.same_event = raw.same_event; dbg.rawGroups = raw.groups.map((g) => g.label + ":" + g.points.length); }
  const okSrc = (i: number) => i === 0 || raw.same_event[i] === true;

  type Cand = { gi: number; p: Point };
  const cands: Cand[] = [];
  raw.groups.forEach((g, gi) => {
    for (const p of g.points) {
      const s = srcs[p.source];
      if (!s || !okSrc(p.source) || !quoteExists(s.text, p.quote) || !datesOk(p.text, p.quote)) continue;
      cands.push({ gi, p: { text: p.text, quote: p.quote, source: { name: niceName(s.name, s.url), url: s.url } } });
    }
  });
  const { bad } = await supportCheck(cands.map((c) => ({ t: c.p.text, q: c.p.quote })));
  const keep = cands.filter((_, i) => !bad.has(i));
  if (dbg) { dbg.quoteOk = cands.length; dbg.supported = keep.length; }
  const groups: Group[] = [];
  raw.groups.forEach((g, gi) => {
    const points = keep.filter((c) => c.gi === gi).map((c) => c.p);
    if (points.length) groups.push({ label: g.label.trim().replace(/[.:]+$/, ""), points });
  });
  const total = groups.reduce((n, g) => n + g.points.length, 0);
  const outlets = [...new Set(groups.flatMap((g) => g.points.map((p) => p.source.name)))];
  // A comparison needs at least two different stances. One party repeating itself is not a perspective.
  dbg.total = total;
  if (total < 2 || groups.length < 2) return { rev: 1, kind: "sides", groups: [], outlets: [], dbg };
  return { rev: 1, kind: "sides", groups, outlets };
}

export function buildPerspectives(url: string): Promise<Perspectives | null> {
  const running = inflight.get(url);
  if (running) return running;
  const p = (async () => {
    const out = await build(url);
    if (out) { mem.set(url, out); await saveCard(key(url), out); }
    return out;
  })().finally(() => inflight.delete(url));
  inflight.set(url, p);
  return p;
}
