import { NextResponse } from "next/server";
import { FetchError } from "@/lib/fetchArticle";
import { LimitError } from "@/lib/cardService";
import { buildExplainer, lookupExplainer, startExplainer } from "@/lib/explainerService";
import type { Ev } from "@/lib/explainer";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { url, stream } = await req.json().catch(() => ({}));
  const key = String(url ?? "").trim();
  if (!key) return NextResponse.json({ error: "bad_url" }, { status: 422 });
  try {
    const hit = await lookupExplainer(key);
    if (hit) return NextResponse.json({ explainer: hit, cached: true });
    if (stream) {
      // Finished sections are sent as soon as they are checked, one JSON line each.
      const job = startExplainer(key);
      const enc = new TextEncoder();
      let off: (() => void) | null = null;
      const body = new ReadableStream({
        start(ctrl) {
          let closed = false;
          const send = (e: Ev) => {
            if (closed) return;
            try { ctrl.enqueue(enc.encode(JSON.stringify(e) + "\n")); } catch { return; }
            if (e.t === "done" || e.t === "error") { closed = true; try { ctrl.close(); } catch {} }
          };
          for (const e of job.events) send(e);
          if (!closed) { job.subs.add(send); off = () => job.subs.delete(send); }
        },
        cancel() { off?.(); },
      });
      return new Response(body, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
    }
    return NextResponse.json({ explainer: await buildExplainer(key) });
  } catch (e) {
    if (e instanceof LimitError) return NextResponse.json({ error: "limit" }, { status: 429 });
    if (e instanceof FetchError) return NextResponse.json({ error: e.code, message: e.message }, { status: 422 });
    console.error("explainer failed:", e instanceof Error ? `${e.name}: ${e.message}` : e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
