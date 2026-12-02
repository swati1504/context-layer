// Merges two copies of a person's saved stories, follows and read times. Whoever acted last wins for each item.
export type SyncFav = { url: string; savedAt: number; [k: string]: unknown };
export type SyncState = { favs: SyncFav[]; favsDel: Record<string, number>; follows: string[]; followsOn: Record<string, number>; followsDel: Record<string, number>; read: Record<string, number> };
export const emptyState = (): SyncState => ({ favs: [], favsDel: {}, follows: [], followsOn: {}, followsDel: {}, read: {} });
const maxMap = (a: Record<string, number> = {}, b: Record<string, number> = {}) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = Math.max(o[k] ?? 0, v); return o; };
const prune = (m: Record<string, number>) => Object.fromEntries(Object.entries(m).filter(([, t]) => Date.now() - t < 120 * 86400_000));

export function merge(a: Partial<SyncState>, b: Partial<SyncState>): SyncState {
  const favsDel = maxMap(a.favsDel, b.favsDel);
  const byUrl = new Map<string, SyncFav>();
  for (const f of [...(a.favs ?? []), ...(b.favs ?? [])]) { const o = byUrl.get(f.url); if (!o || f.savedAt > o.savedAt) byUrl.set(f.url, f); }
  const favs = [...byUrl.values()].filter((f) => f.savedAt > (favsDel[f.url.toLowerCase()] ?? 0)).sort((x, y) => y.savedAt - x.savedAt).slice(0, 200);
  const followsOn = maxMap(a.followsOn, b.followsOn);
  const followsDel = maxMap(a.followsDel, b.followsDel);
  const names = new Map<string, string>();
  for (const n of [...(a.follows ?? []), ...(b.follows ?? [])]) if (!names.has(n.toLowerCase())) names.set(n.toLowerCase(), n);
  const follows = [...names].filter(([k]) => (followsOn[k] ?? 1) > (followsDel[k] ?? 0)).map(([, v]) => v).slice(0, 100);
  return { favs, favsDel: prune(favsDel), follows, followsOn, followsDel: prune(followsDel), read: maxMap(a.read, b.read) };
}
