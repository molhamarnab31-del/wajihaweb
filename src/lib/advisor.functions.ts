import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { publicClient } from "./public.server";

export const suggestService = createServerFn({ method: "POST" })
  .validator((d) => z.object({ need: z.string().trim().min(10).max(1500) }).parse(d))
  .handler(async ({ data }) => {
    const { data: services } = await publicClient()
      .from("services")
      .select("slug,title,short_description")
      .eq("is_active", true)
      .order("sort_order");
    if (!services?.length) return { ok: false as const, error: "لا توجد خدمات متاحة حاليًا." };
    try {
      const { suggestServices } = await import("./advisor.server");
      const r = await suggestServices(data.need, services);
      const items = r.items.map((i) => ({
        ...i,
        title: services.find((s) => s.slug === i.slug)!.title,
      }));
      if (!items.length)
        return {
          ok: false as const,
          error: "لم نتمكن من تحديد خدمة مناسبة، جرّب وصفًا أوضح أو تواصل معنا.",
        };
      return { ok: true as const, summary: r.summary, items };
    } catch (e) {
      const m = e instanceof Error ? e.message : "";
      console.error("advisor error", m);
      if (m.includes("429"))
        return { ok: false as const, error: "الطلبات كثيرة الآن، حاول بعد قليل." };
      if (m.includes("402"))
        return { ok: false as const, error: "الخدمة متوقفة مؤقتًا، تواصل معنا مباشرة." };
      return {
        ok: false as const,
        error: "تعذر الحصول على اقتراح الآن، حاول لاحقًا أو تواصل معنا.",
      };
    }
  });
