import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

type ServiceItem = { slug: string; title: string; short_description: string | null };
type AdvisorResult = { summary: string; items: { slug: string; reason: string }[] };

function buildSystemPrompt(services: ServiceItem[]) {
  const catalog = services
    .map((s) => `- ${s.slug}: ${s.title} — ${s.short_description ?? ""}`)
    .join("\n");
  return (
    "أنت مستشار خدمات رقمية لموقع واجهة (wajihaweb.com) المتخصص في تصميم وتطوير المواقع والمتاجر في الإمارات والوطن العربي. " +
    "اختر من القائمة فقط من 1 إلى 3 خدمات الأنسب لاحتياج الزائر. أجب بـ JSON فقط بدون أي نص آخر بالشكل: " +
    '{"summary":"جملة أو جملتان بالعربية تلخص الاحتياج","items":[{"slug":"...","reason":"سبب قصير بالعربية"}]}\n\nالخدمات:\n' +
    catalog
  );
}

function parseAdvisorJson(text: string, services: ServiceItem[]): AdvisorResult {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("EMPTY");
  const parsed = JSON.parse(match[0]) as {
    summary?: string;
    items?: { slug: string; reason: string }[];
  };
  const known = new Set(services.map((s) => s.slug));
  const items = (parsed.items ?? []).filter((i) => known.has(i.slug)).slice(0, 3);
  if (!items.length) throw new Error("EMPTY");
  return {
    summary: String(parsed.summary ?? ""),
    items,
  };
}

async function callGeminiNative(
  apiKey: string,
  systemPrompt: string,
  need: string,
): Promise<string> {
  const model = process.env["AI_MODEL"]?.trim() || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: need }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    }),
  });
  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    console.error(`[Advisor/Gemini] HTTP ${res.status}:`, errBody.slice(0, 300));
    throw new Error(`STATUS_${res.status}`);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) throw new Error("EMPTY");
  return text;
}

export async function suggestServices(
  need: string,
  services: ServiceItem[],
): Promise<AdvisorResult> {
  const systemPrompt = buildSystemPrompt(services);
  const geminiKey = process.env["GEMINI_API_KEY"]?.trim();
  const openaiKey = process.env["OPENAI_API_KEY"]?.trim();
  const customKey = process.env["AI_API_KEY"]?.trim();

  if (geminiKey) {
    const text = await callGeminiNative(geminiKey, systemPrompt, need);
    return parseAdvisorJson(text, services);
  }

  if (customKey || openaiKey) {
    const apiKey = (customKey || openaiKey)!;
    const baseURL = customKey ? process.env["AI_BASE_URL"]?.trim() : undefined;
    const modelId = process.env["AI_MODEL"]?.trim() || "gpt-4o-mini";
    const provider = createOpenAI({ apiKey, ...(baseURL ? { baseURL } : {}) });
    const { text } = await generateText({
      model: provider.chat(modelId),
      system: systemPrompt,
      prompt: need,
    });
    return parseAdvisorJson(text, services);
  }

  throw new Error("CONFIG");
}
