import { NextResponse, after } from "next/server";
import { checkUpdates, isStale, lookupUpdates, since } from "@/lib/updates";
import { demoUpdates } from "@/lib/demo";

export const maxDuration = 60;

// POST {url, since}: the changes after `since`, checking the story first when it has not been checked for a few hours.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const url = String(b.url ?? "").trim();
  const at = Number(b.since) || 0;
  if (!url) return NextResponse.json({ count: 0, entries: [] });
  if (demoUpdates(url) && b.via !== "saved") return NextResponse.json({ count: 0, entries: [] }); // demo: the "what changed" box only appears when opened from Saved
  try {
    const u = (await checkUpdates(url)) ?? (await lookupUpdates(url));
    return NextResponse.json(since(u, at));
  } catch (e) {
    console.error("updates failed:", e instanceof Error ? e.message : e);
    return NextResponse.json({ count: 0, entries: [] });
  }
}

// PUT {items:[{url, since}]}: counts for a list (feed, Saved). Reads what is stored; stale stories are re-checked in the background.
export async function PUT(req: Request) {
  const b = await req.json().catch(() => ({}));
  const items: { url: string; since: number }[] = (Array.isArray(b.items) ? b.items : []).slice(0, 40).map((x: { url?: string; since?: number }) => ({ url: String(x.url ?? ""), since: Number(x.since) || 0 })).filter((x: { url: string }) => x.url);
  const out: Record<string, number> = {};
  const latest: Record<string, { kind: string; text: string; at: number }> = {};
  const stale: string[] = [];
  await Promise.all(items.map(async (it) => {
    const u = await lookupUpdates(it.url);
    const s = since(u, it.since);
    out[it.url] = s.count;
    if (s.entries[0]) latest[it.url] = { kind: s.entries[0].items[0].kind, text: s.entries[0].items[0].text, at: s.entries[0].at };
    if (isStale(u) && u) stale.push(it.url);
  }));
  if (stale.length) after(async () => { for (const u of stale.slice(0, 3)) { try { await checkUpdates(u); } catch {} } });
  return NextResponse.json({ counts: out, latest });
}
