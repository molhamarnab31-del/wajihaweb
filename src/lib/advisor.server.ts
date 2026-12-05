import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

export async function suggestServices(
  need: string,
  services: { slug: string; title: string; short_description: string | null }[],
) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("CONFIG");
  let runId: string | undefined;
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: async (input, init) => {
      const headers = new Headers(init?.headers);
      if (runId) headers.set("X-Lovable-AIG-Run-ID", runId);
      const res = await fetch(input, { ...init, headers });
      runId ??= res.headers.get("X-Lovable-AIG-Run-ID") ?? undefined;
      if (!res.ok) throw new Error(`STATUS_${res.status}`);
      return res;
    },
  });
  const catalog = services
    .map((s) => `- ${s.slug}: ${s.title} — ${s.short_description ?? ""}`)
    .join("\n");
  const result = streamText({
    model: provider.responses("openai/gpt-6-astra"),
    system:
      "أنت مستشار خدمات رقمية لموقع واجهة. اختر من القائمة فقط من 1 إلى 3 خدمات الأنسب لاحتياج الزائر. أجب بـ JSON فقط بدون أي نص آخر بالشكل: " +
      '{"summary":"جملة أو جملتان بالعربية تلخص الاحتياج","items":[{"slug":"...","reason":"سبب قصير بالعربية"}]}\n\nالخدمات:\n' +
      catalog,
    prompt: need,
    providerOptions: {
      openai: {
        store: false,
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        include: ["reasoning.encrypted_content"],
      },
    },
  });
  const text = await result.text;
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("EMPTY");
  const parsed = JSON.parse(match[0]) as {
    summary?: string;
    items?: { slug: string; reason: string }[];
  };
  const known = new Set(services.map((s) => s.slug));
  return {
    summary: String(parsed.summary ?? ""),
    items: (parsed.items ?? []).filter((i) => known.has(i.slug)).slice(0, 3),
  };
}
