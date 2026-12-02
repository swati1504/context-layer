// Provider-agnostic structured-JSON call. Switch with LLM_PROVIDER (openai | anthropic).
import OpenAI from "openai";

export type LlmResult = { json: unknown; inputTokens: number; outputTokens: number; model: string };

export async function llmJson(opts: { system: string; user: string; schemaName: string; schema: object }): Promise<LlmResult> {
  const provider = process.env.LLM_PROVIDER ?? "openai";
  if (provider === "openai") {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";
    const r = await client.chat.completions.create({
      model,
      temperature: 0.2,
      messages: [
        { role: "system", content: opts.system },
        { role: "user", content: opts.user },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: opts.schemaName, strict: true, schema: opts.schema as Record<string, unknown> },
      },
    });
    return {
      json: JSON.parse(r.choices[0].message.content ?? "{}"),
      inputTokens: r.usage?.prompt_tokens ?? 0,
      outputTokens: r.usage?.completion_tokens ?? 0,
      model,
    };
  }
  throw new Error(`LLM_PROVIDER "${provider}" not wired yet`);
}

// Same call, but the text arrives piece by piece so a caller can use finished parts while the rest is still being written.
export async function llmJsonStream(opts: { system: string; user: string; schemaName: string; schema: object }, onText: (full: string) => void): Promise<LlmResult> {
  const provider = process.env.LLM_PROVIDER ?? "openai";
  if (provider !== "openai") throw new Error(`LLM_PROVIDER "${provider}" not wired yet`);
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";
  const stream = await client.chat.completions.create({
    model,
    temperature: 0.2,
    stream: true,
    stream_options: { include_usage: true },
    messages: [{ role: "system", content: opts.system }, { role: "user", content: opts.user }],
    response_format: { type: "json_schema", json_schema: { name: opts.schemaName, strict: true, schema: opts.schema as Record<string, unknown> } },
  });
  let full = "", inTok = 0, outTok = 0;
  for await (const ch of stream) {
    const d = ch.choices[0]?.delta?.content;
    if (d) { full += d; onText(full); }
    if (ch.usage) { inTok = ch.usage.prompt_tokens; outTok = ch.usage.completion_tokens; }
  }
  return { json: JSON.parse(full || "{}"), inputTokens: inTok, outputTokens: outTok, model };
}
