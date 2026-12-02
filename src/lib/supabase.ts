// Minimal Supabase REST client (service role, server only). Everything degrades gracefully if keys are missing.
const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const sbEnabled = !!(base && key);

async function rest(path: string, init: RequestInit & { prefer?: string } = {}) {
  if (!sbEnabled) return null;
  const { prefer, ...rest } = init;
  const res = await fetch(`${base}/rest/v1/${path}`, {
    ...rest,
    cache: "no-store",
    headers: { apikey: key!, Authorization: `Bearer ${key}`, "content-type": "application/json", ...(prefer ? { Prefer: prefer } : {}) },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res || !res.ok) {
    if (res) console.error("supabase", path, res.status, (await res.text()).slice(0, 200));
    return null;
  }
  return res;
}

export async function getCachedCard(url: string): Promise<unknown | null> {
  const r = await rest(`cards?url=eq.${encodeURIComponent(url)}&select=card&limit=1`);
  if (!r) return null;
  const rows = (await r.json()) as { card: unknown }[];
  return rows[0]?.card ?? null;
}
export async function getCachedCards(urls: string[]): Promise<Record<string, unknown>> {
  if (!urls.length) return {};
  const list = urls.map((u) => `"${u.replace(/"/g, "")}"`).join(",");
  const r = await rest(`cards?url=in.(${encodeURIComponent(list)})&select=url,card`);
  if (!r) return {};
  const rows = (await r.json()) as { url: string; card: unknown }[];
  return Object.fromEntries(rows.map((x) => [x.url, x.card]));
}
export async function saveCard(url: string, card: unknown) {
  await rest("cards", { method: "POST", body: JSON.stringify({ url, card }), prefer: "resolution=merge-duplicates,return=minimal" });
}
export async function insertEvent(e: { pid: string; event: string; props: unknown }) {
  await rest("events", { method: "POST", body: JSON.stringify(e), prefer: "return=minimal" });
}
export async function insertReport(r: { url: string; claim: string; reason: string; pid: string }) {
  await rest("reports", { method: "POST", body: JSON.stringify(r), prefer: "return=minimal" });
}
export async function listEvents(limit = 20000) {
  const r = await rest(`events?select=ts,pid,event,props&order=ts.desc&limit=${limit}`);
  return r ? ((await r.json()) as { ts: string; pid: string; event: string; props: Record<string, unknown> }[]) : [];
}
export async function listReports() {
  const r = await rest("reports?select=*&order=ts.desc&limit=200");
  return r ? ((await r.json()) as Record<string, unknown>[]) : [];
}

export type Comment = { id: string; url: string; title: string; parent: string | null; name: string; body: string; hidden: boolean; ts: string; likes?: number };
export async function listComments(url: string, includeHidden = false) {
  const r = await rest(`comments?url=eq.${encodeURIComponent(url)}${includeHidden ? "" : "&hidden=eq.false"}&select=*&order=ts.asc&limit=300`);
  return r ? ((await r.json()) as Comment[]) : [];
}
export async function recentComments(includeHidden = false, limit = 300) {
  const r = await rest(`comments?${includeHidden ? "" : "hidden=eq.false&"}select=*&order=ts.desc&limit=${limit}`);
  return r ? ((await r.json()) as Comment[]) : [];
}
export async function getComment(id: string) {
  const r = await rest(`comments?id=eq.${encodeURIComponent(id)}&select=*&limit=1`);
  return r ? (((await r.json()) as Comment[])[0] ?? null) : null;
}
export async function insertComment(c: { url: string; title: string; parent: string | null; name: string; body: string }) {
  const r = await rest("comments", { method: "POST", body: JSON.stringify(c), prefer: "return=representation" });
  return r ? (((await r.json()) as Comment[])[0] ?? null) : null;
}
export async function likeComment(id: string, delta: 1 | -1) {
  const c = await getComment(id);
  if (!c) return null;
  const likes = Math.max(0, (c.likes ?? 0) + delta);
  const r = await rest(`comments?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ likes }), prefer: "return=minimal" });
  return r ? likes : null;
}
export async function setCommentHidden(id: string, hidden: boolean) {
  const r = await rest(`comments?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ hidden }), prefer: "return=minimal" });
  return !!r;
}
