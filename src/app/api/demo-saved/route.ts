import { NextResponse } from "next/server";
import { DEMO_ON, U1, demoCard } from "@/lib/demo";

// Demo: the Saved tab starts with the Huang story already saved, on any device. Not used when demo mode is off.
export async function GET() {
  const card = DEMO_ON ? demoCard(U1) : null;
  if (!card) return NextResponse.json({ fav: null });
  return NextResponse.json({ fav: { url: U1, title: card.publisher_headline, source: "The Next Web", savedAt: Date.now() - 2 * 3600_000, card } }, { headers: { "cache-control": "no-store" } });
}
