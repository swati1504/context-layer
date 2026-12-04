import { fetchArticle } from "./fetchArticle";
import { generateExplainerStream, type Explainer, type Ev } from "./explainer";
import { getCachedCard, saveCard } from "./supabase";
import { takeBudget } from "./budget";
import { LimitError } from "./cardService";
import { demoExplainer } from "./demo";

const key = (url: string) => "x2:" + url;
const mem = new Map<string, Explainer>();
const isX = (c: unknown): c is Explainer => (c as { rev?: number } | null)?.rev === 4 && Array.isArray((c as Explainer).sections);

export async function lookupExplainer(url: string): Promise<Explainer | null> {
  const d = demoExplainer(url);
  if (d) return d;
  const m = mem.get(url);
  if (m) return m;
  const s = await getCachedCard(key(url));
  if (isX(s)) { mem.set(url, s); return s; }
  return null;
}

// One build per story at a time. Anyone who asks while it runs gets the parts finished so far, then the rest as they arrive.
type Job = { events: Ev[]; subs: Set<(e: Ev) => void>; done: Promise<Explainer> };
const jobs = new Map<string, Job>();

export function startExplainer(url: string): Job {
  const running = jobs.get(url);
  if (running) return running;
  const job: Job = { events: [], subs: new Set(), done: undefined as unknown as Promise<Explainer> };
  const push = (e: Ev) => { job.events.push(e); job.subs.forEach((f) => f(e)); };
  job.done = (async () => {
    try {
      if (!takeBudget()) throw new LimitError("limit");
      const x = await generateExplainerStream(await fetchArticle(url, { withPrimary: true }), push);
      mem.set(url, x);
      await saveCard(key(url), x);
      return x;
    } catch (e) {
      push({ t: "error", code: e instanceof LimitError ? "limit" : "server" });
      throw e;
    } finally {
      setTimeout(() => jobs.delete(url), 5000);
    }
  })();
  job.done.catch(() => {});
  jobs.set(url, job);
  return job;
}

export function buildExplainer(url: string): Promise<Explainer> {
  return startExplainer(url).done;
}
