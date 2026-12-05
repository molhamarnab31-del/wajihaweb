import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

/**
 * Supports standard OpenAI (`OPENAI_API_KEY`), Google Gemini (`GEMINI_API_KEY`),
 * or any OpenAI-compatible provider (`AI_API_KEY` + `AI_BASE_URL` + `AI_MODEL`).
 */
function resolveAiProvider() {
  const geminiKey = process.env["GEMINI_API_KEY"]?.trim();
  const openaiKey = process.env["OPENAI_API_KEY"]?.trim();
  const customKey = process.env["AI_API_KEY"]?.trim();

  if (customKey) {
    const baseURL = process.env["AI_BASE_URL"]?.trim();
    const modelId = process.env["AI_MODEL"]?.trim() || "gpt-4o-mini";
    const provider = createOpenAI({ apiKey: customKey, ...(baseURL ? { baseURL } : {}) });
    return provider.chat(modelId);
  }

  if (openaiKey) {
    const modelId = process.env["AI_MODEL"]?.trim() || "gpt-4o-mini";
    const provider = createOpenAI({ apiKey: openaiKey });
    return provider.chat(modelId);
  }

  if (geminiKey) {
    const modelId = process.env["AI_MODEL"]?.trim() || "gemini-2.5-flash";
    const provider = createOpenAI({
      apiKey: geminiKey,
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    });
    return provider.chat(modelId);
  }

  throw new Error("CONFIG");
}

export async function suggestServices(
  need: string,
  services: { slug: string; title: string; short_description: string | null }[],
) {
  const model = resolveAiProvider();
  const catalog = services
    .map((s) => `- ${s.slug}: ${s.title} — ${s.short_description ?? ""}`)
    .join("\n");

  const { text } = await generateText({
    model,
    system:
      "أنت مستشار خدمات رقمية لموقع واجهة (wajihaweb.com) المتخصص في تصميم وتطوير المواقع والمتاجر في الإمارات والوطن العربي. اختر من القائمة فقط من 1 إلى 3 خدمات الأنسب لاحتياج الزائر. أجب بـ JSON فقط بدون أي نص آخر بالشكل: " +
      '{"summary":"جملة أو جملتان بالعربية تلخص الاحتياج","items":[{"slug":"...","reason":"سبب قصير بالعربية"}]}\n\nالخدمات:\n' +
      catalog,
    prompt: need,
  });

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
