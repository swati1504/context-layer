"use client";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";

// Optional sign-in (Google or an emailed link). Reading never needs it; it only keeps saved stories and follows in sync across devices.
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const authEnabled = !!(URL_ && KEY);
let client: SupabaseClient | null = null;
export function sb(): SupabaseClient | null {
  if (!authEnabled) return null;
  return (client ??= createClient(URL_!, KEY!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }));
}
export async function getSession(): Promise<Session | null> {
  try { return (await sb()?.auth.getSession())?.data.session ?? null; } catch { return null; }
}
const back = () => window.location.origin + "/saved";
export async function signInGoogle() {
  const { error } = (await sb()?.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back() } })) ?? { error: new Error("off") };
  return error ? "error" : "ok";
}
export async function emailLink(email: string): Promise<"sent" | "bad_email" | "error"> {
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return "bad_email";
  const { error } = (await sb()?.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: back() } })) ?? { error: new Error("off") };
  return error ? "error" : "sent";
}
export async function signOut() { try { await sb()?.auth.signOut(); } catch {} }
