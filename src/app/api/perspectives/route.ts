import { NextResponse } from "next/server";
import { LimitError } from "@/lib/cardService";
import { buildPerspectives, lookupPerspectives } from "@/lib/perspectives";

export const maxDuration = 60;

// GET returns what is already built. POST builds it (once at a time per story) and returns it.
export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("u") ?? "";
  if (!url) return NextResponse.json({ p: null });
  return NextResponse.json({ p: await lookupPerspectives(url) });
}
export async function POST(req: Request) {
  const { url } = await req.json().catch(() => ({}));
  const key = String(url ?? "").trim();
  if (!key) return NextResponse.json({ p: null });
  try {
    return NextResponse.json({ p: (await lookupPerspectives(key)) ?? (await buildPerspectives(key)) });
  } catch (e) {
    if (e instanceof LimitError) return NextResponse.json({ p: null, error: "limit" }, { status: 429 });
    console.error("perspectives failed:", e instanceof Error ? `${e.name}: ${e.message}` : e);
    return NextResponse.json({ p: null, error: "server" }, { status: 500 });
  }
}
