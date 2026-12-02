import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { getFeed } from "@/lib/feed";
import { buildCard, lookupCard } from "@/lib/cardService";
import { buildPerspectives, lookupPerspectives } from "@/lib/perspectives";
import { buildExplainer, lookupExplainer } from "@/lib/explainerService";

export const maxDuration = 300;

// Pre-builds cards for the top feed stories (or given urls) so they open instantly.
export async function POST(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const n = Math.min(Number(body.count ?? 8), 12);
  const urls: string[] = Array.isArray(body.urls) && body.urls.length ? body.urls : (await getFeed()).slice(0, n).map((i) => i.url);
  const results: { url: string; status: string; verified?: string }[] = [];
  for (const url of urls) {
    try {
      if (body.perspectives) {
        if (!(await lookupCard(url))) await buildCard(url);
        const had = await lookupPerspectives(url);
        const px = had ?? (await buildPerspectives(url));
        results.push({ url, status: had ? "perspectives cached" : `perspectives ${px?.kind ?? "none"}: ${px?.groups.length ?? 0} groups`, verified: px?.outlets.join(", ") });
        continue;
      }
      if (body.explainers) {
        if (!(await lookupCard(url))) await buildCard(url);
        const had = await lookupExplainer(url);
        if (!had) await buildExplainer(url);
        results.push({ url, status: had ? "explainer cached" : "explainer built" });
        continue;
      }
      if (await lookupCard(url)) { results.push({ url, status: "already built" }); continue; }
      const card = await buildCard(url);
      results.push({ url, status: "built", verified: `${card.verification.verified}/${card.verification.total}` });
    } catch (e) {
      results.push({ url, status: "failed: " + (e instanceof Error ? e.message : "error") });
    }
  }
  return NextResponse.json({ results });
}
