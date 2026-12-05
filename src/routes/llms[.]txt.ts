import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site-url";
import { SOLUTIONS } from "@/lib/solutions-data";
import { BLOG_POSTS } from "@/lib/blog-data";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () => {
        const lines = [
          "# واجهة (Wajiha Web) — استوديو تصميم وتطوير المواقع والمتاجر الإلكترونية",
          "",
          "> استوديو رقمي عربي متخصص في تصميم وتطوير المواقع الإلكترونية، المتاجر الإلكترونية، تطبيقات الجوال، تصميم واجهات المستخدم UI/UX، تحسين محركات البحث SEO، ودمج الذكاء الاصطناعي. نخدم العملاء في دولة الإمارات العربية المتحدة (دبي، أبوظبي، الشارقة) وكافة دول الوطن العربي.",
          "",
          "## الصفحات الرئيسية",
          `- الرئيسية: ${SITE_URL}/`,
          `- خدماتنا: ${SITE_URL}/services`,
          `- أعمالنا: ${SITE_URL}/projects`,
          `- حلول القطاعات والإمارات: ${SITE_URL}/solutions`,
          `- المدونة والأدلة: ${SITE_URL}/blog`,
          `- لماذا واجهة: ${SITE_URL}/why-us`,
          `- الأسئلة الشائعة: ${SITE_URL}/faqs`,
          `- تواصل معنا وطلب عرض سعر: ${SITE_URL}/contact`,
          "",
          "## حلول القطاعات والسوق الإماراتي",
          ...SOLUTIONS.map((s) => `- ${s.title}: ${SITE_URL}/solutions/${s.slug}`),
          "",
          "## مقالات وأدلة المدونة",
          ...BLOG_POSTS.map((p) => `- ${p.title}: ${SITE_URL}/blog/${p.slug}`),
          "",
          `## خريطة الموقع`,
          `- Sitemap: ${SITE_URL}/sitemap.xml`,
          "",
        ];

        return new Response(lines.join("\n"), {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
