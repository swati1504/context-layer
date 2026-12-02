import { NextResponse } from "next/server";
import { getCachedCard, saveCard } from "@/lib/supabase";
import { emptyState, merge, type SyncState } from "@/lib/syncMerge";

export const maxDuration = 30;
const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Who is asking? Ask Supabase to check the sign-in token; never trust an id sent by the browser.
async function userId(req: Request): Promise<string | null> {
  const auth = req.headers.get("authorization") ?? "";
  if (!base || !anon || !auth.startsWith("Bearer ")) return null;
  const r = await fetch(`${base}/auth/v1/user`, { headers: { apikey: anon, authorization: auth }, cache: "no-store" });
  if (!r.ok) return null;
  const u = (await r.json().catch(() => null)) as { id?: string } | null;
  return u?.id ?? null;
}

// POST {state}: merges this device's copy into the account's stored copy and returns the result.
export async function POST(req: Request) {
  const id = await userId(req);
  if (!id) return NextResponse.json({ error: "signin" }, { status: 401 });
  const raw = await req.text();
  if (raw.length > 3_000_000) return NextResponse.json({ error: "too_big" }, { status: 413 });
  const b = JSON.parse(raw || "{}") as { state?: Partial<SyncState> };
  const stored = (await getCachedCard("acct:" + id)) as Partial<SyncState> | null;
  const state = merge(stored ?? emptyState(), b.state ?? {});
  await saveCard("acct:" + id, state);
  return NextResponse.json({ state });
}
