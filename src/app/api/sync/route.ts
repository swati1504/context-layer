import { NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import { getCachedCard, saveCard } from "@/lib/supabase";
import { emptyState, merge, type SyncState } from "@/lib/syncMerge";

export const maxDuration = 30;
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
const FORMAT = /^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/;
const makeCode = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => ALPHA[randomInt(ALPHA.length)]).join("")).join("-");
const norm = (c: unknown) => String(c ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{4})(?=.)/g, "$1-");

// POST {code?, state}: no code creates one. With a code, merges this device's copy into the stored one and returns the result.
export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 3_000_000) return NextResponse.json({ error: "too_big" }, { status: 413 });
  const b = JSON.parse(raw || "{}") as { code?: string; state?: Partial<SyncState>; join?: boolean };
  let code = norm(b.code);
  if (!b.code) {
    code = makeCode();
  } else if (!FORMAT.test(code)) return NextResponse.json({ error: "bad_code" }, { status: 400 });
  const stored = (await getCachedCard("sync:" + code)) as Partial<SyncState> | null;
  if (b.code && b.join && !stored) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const state = merge(stored ?? emptyState(), b.state ?? {});
  await saveCard("sync:" + code, state);
  return NextResponse.json({ code, state });
}
