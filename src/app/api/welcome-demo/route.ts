import { NextResponse, connection } from "next/server";
import { getFeed, groupStories } from "@/lib/feed";
import { lookupMany } from "@/lib/cardService";

// A real, already-checked story for the welcome page. Reads cached cards only, so it never spends on generation.
export async function GET() {
  await connection();
  try {
    const groups = groupStories(await getFeed()).slice(0, 25);
    const cards = await lookupMany(groups.map((g) => g.url));
    for (const g of groups) {
      const c = cards[g.url];
      if (!c || !c.approved) continue;
      const parts = (c.summary.parts?.length ? c.summary.parts : [{ text: c.summary.text, quote: c.summary.quote, from: c.summary.from }]).filter((p) => p.quote);
      if (parts.length < 1) continue;
      const lc = (s: string) => s.toLowerCase();
      for (const j of c.jargon) {
        const termPart = parts.find((p) => lc(p.text).includes(lc(j.term)));
        if (!termPart) continue;
        const claimPart = parts.find((p) => p !== termPart) ?? termPart;
        const src = c.sources.find((s) => s.kind === claimPart.from) ?? c.sources[c.sources.length - 1];
        return NextResponse.json(
          { url: g.url, source: g.source, headline: c.headline, term: j.term, plain: j.plain, termText: termPart.text, claim: { text: claimPart.text, quote: claimPart.quote, srcUrl: src.url } },
          { headers: { "cache-control": "public, s-maxage=600, stale-while-revalidate=3600" } },
        );
      }
    }
  } catch {}
  return NextResponse.json({ none: true }, { headers: { "cache-control": "public, s-maxage=60" } });
}
