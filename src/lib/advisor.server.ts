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
  const model = process.env["AI_MODEL"]?.trim() || "gemini-3.5-flash-lite";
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

const KEYWORD_RULES: { slug: string; pattern: RegExp; reason: string }[] = [
  {
    slug: "store",
    pattern: /متجر|بيع|منتج|سلة|دفع|شحن|ملابس|عطور|تسوق|اونلاين|أونلاين|كافتيريا|مطعم|كافيه|منيو|طلب/i,
    reason: "تتيح لك عرض منتجاتك أو قائمتك واستقبال الطلبات والدفع أونلاين بسهولة.",
  },
  {
    slug: "web",
    pattern: /موقع|شركة|عقار|عيادة|مكتب|تعريفي|صفحة|منصة|كافتيريا|مطعم|كافيه|مشروع/i,
    reason: "بناء موقع احترافي سريع ومتوافق مع الهاتف يعرض خدماتك ويجلب لك عملاء جدد.",
  },
  {
    slug: "ui-ux",
    pattern: /تصميم|واجهة|شكل|تجربة|مستخدم|هوية|حديث|احترافي/i,
    reason: "تصميم واجهة عصرية وسهلة الاستخدام ترفع ثقة الزوار وتزيد معدل التحويل.",
  },
  {
    slug: "mobile",
    pattern: /تطبيق|جوال|موبايل|ايفون|آيفون|اندرويد|أندرويد|app/i,
    reason: "تطوير تطبيق جوال سريع لأنظمة iOS و Android مرتبط بمشروعك.",
  },
  {
    slug: "seo",
    pattern: /سيو|جوجل|قوقل|بحث|تصدر|تصدّر|زيارات|ظهور|seo/i,
    reason: "تحسين ظهور موقعك في الصفحة الأولى في جوجل وجلب عملاء مستهدفين يوميًا.",
  },
  {
    slug: "ai",
    pattern: /ذكاء|بوت|شات|رد آلي|تلقائي|أتمتة|ai/i,
    reason: "دمج مساعد ذكي يرد على استفسارات عملائك على مدار الساعة ويحجز الطلبات.",
  },
  {
    slug: "brand",
    pattern: /شعار|لوجو|هوية|براند|بصرية/i,
    reason: "بناء هوية بصرية وشعار احترافي يميز علامتك التجارية عن المنافسين.",
  },
  {
    slug: "ads",
    pattern: /اعلان|إعلان|حملة|تسويق|مبيعات|عملاء|ads/i,
    reason: "إطلاق حملات إعلانية مستهدفة على جوجل لجلب عملاء فوريين لمشروعك.",
  },
];

function fallbackSuggest(need: string, services: ServiceItem[]): AdvisorResult {
  const known = new Set(services.map((s) => s.slug));
  const picked: { slug: string; reason: string }[] = [];
  for (const rule of KEYWORD_RULES) {
    if (known.has(rule.slug) && rule.pattern.test(need)) {
      picked.push({ slug: rule.slug, reason: rule.reason });
      if (picked.length === 3) break;
    }
  }
  if (!picked.length) {
    for (const fallbackSlug of ["web", "ui-ux", "seo"]) {
      if (known.has(fallbackSlug)) {
        const rule = KEYWORD_RULES.find((r) => r.slug === fallbackSlug);
        picked.push({
          slug: fallbackSlug,
          reason: rule?.reason ?? "خدمة أساسية لبناء حضور رقمي احترافي وسريع لمشروعك.",
        });
      }
    }
  }
  return {
    summary:
      "بناءً على وصف مشروعك، هذه أنسب الخدمات لتأسيس حضور رقمي سريع ومهيأ لجذب العملاء في الإمارات والوطن العربي:",
    items: picked.slice(0, 3),
  };
}

export async function suggestServices(
  need: string,
  services: ServiceItem[],
): Promise<AdvisorResult> {
  const systemPrompt = buildSystemPrompt(services);
  const geminiKey = process.env["GEMINI_API_KEY"]?.trim();
  const openaiKey = process.env["OPENAI_API_KEY"]?.trim();
  const customKey = process.env["AI_API_KEY"]?.trim();

  try {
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
  } catch (err) {
    console.error("[Advisor] AI provider failed, using smart fallback:", err);
  }

  return fallbackSuggest(need, services);
}
