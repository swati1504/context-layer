import { NextResponse, after, connection } from "next/server";
import { getFeed, groupStories } from "@/lib/feed";
import { buildCard, lookupMany } from "@/lib/cardService";
import { buildExplainer, lookupExplainer } from "@/lib/explainerService";

let warmingSince = 0; // a run that never finished (instance stopped) stops blocking after 90 seconds
// Run a few jobs at a time, so one slow story does not hold up the rest.
async function inPool<T>(items: T[], size: number, fn: (x: T) => Promise<void>) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => { while (next < items.length) { const x = items[next++]; try { await fn(x); } catch {} } }));
}

export const maxDuration = 60;

export async function GET(req: Request) {
  await connection();
  try {
    const dbg: Record<string, number | string> = {};
    const groups = groupStories(await getFeed(dbg));
    if (new URL(req.url).searchParams.get("debug")) return NextResponse.json({ feeds: dbg, total: groups.length, byTopic: Object.fromEntries([...new Set(groups.flatMap((g) => g.topics))].map((t) => [t, groups.filter((g) => g.topics.includes(t)).length])) });
    const cards = await lookupMany(groups.map((g) => g.url));
    const items = groups.map((g) => ({ ...g, card: cards[g.url] ?? null }));
    // Build cards for the top stories in the background so the first click is instant.
    // Take stories round-robin across topics so every interest gets a few ready cards.
    const pending = items.filter((i) => !i.card);
    const seen = new Set<string>();
    const todo: string[] = [];
    for (let round = 0; round < 2 && todo.length < 8; round++) {
      for (const t of new Set(pending.flatMap((i) => i.topics))) {
        const it = pending.find((p) => p.topics.includes(t) && !seen.has(p.url));
        if (it && todo.length < 8) { seen.add(it.url); todo.push(it.url); }
      }
    }
    for (const i of pending.slice(0, 3)) if (!seen.has(i.url) && todo.length < 8) todo.push(i.url);
    // Then the full picture for the newest stories, so it is already written when someone opens them.
    const top = items.slice(0, 8).map((i) => i.url);
    if (Date.now() - warmingSince > 90_000 && (todo.length || top.length)) {
      warmingSince = Date.now();
      after(async () => {
        try {
          await inPool(todo, 3, async (u) => { await buildCard(u); });
          await inPool(top, 3, async (u) => { if (!(await lookupExplainer(u))) await buildExplainer(u); });
        } finally { warmingSince = 0; }
      });
    }
    return NextResponse.json({ items });
  } catch (e) {
    console.error("feed failed:", e);
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}
