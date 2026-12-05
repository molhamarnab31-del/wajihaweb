import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site-url";
import { SOLUTIONS } from "@/lib/solutions-data";
import { BLOG_POSTS } from "@/lib/blog-data";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () => {
        const lines = [
          "# واجهة (Wajiha Web)",
          "",
          "> استوديو رقمي عربي متخصص في تصميم وتطوير المواقع الإلكترونية، المتاجر الإلكترونية، تطبيقات الجوال، تصميم واجهات المستخدم UI/UX، تحسين محركات البحث SEO، ودمج الذكاء الاصطناعي. نخدم العملاء في دولة الإمارات العربية المتحدة (دبي، أبوظبي، الشارقة) وكافة دول الوطن العربي.",
          "",
          "## الصفحات الرئيسية",
          `- [الرئيسية](${SITE_URL}/): الصفحة الرئيسية لاستوديو واجهة لتصميم وتطوير المواقع والمتاجر.`,
          `- [خدماتنا](${SITE_URL}/services): جميع خدمات التطوير والتصميم والتسويق والسيو والدعم الفني.`,
          `- [أعمالنا](${SITE_URL}/projects): معرض المواقع والمتاجر والنماذج التفاعلية المنفذة.`,
          `- [حلول القطاعات والإمارات](${SITE_URL}/solutions): صفحات هبوط مخصصة لمدن الإمارات والسعودية والقطاعات.`,
          `- [المدونة](${SITE_URL}/blog): أدلة عملية عن تكلفة تصميم المواقع والمتاجر وتحسين محركات البحث.`,
          `- [لماذا واجهة](${SITE_URL}/why-us): منهجية العمل ومعايير الجودة والأداء.`,
          `- [الأسئلة الشائعة](${SITE_URL}/faqs): إجابات عن التكلفة والمدة وبوابات الدفع والدعم.`,
          `- [تواصل معنا](${SITE_URL}/contact): طلب عرض سعر مباشر أو التواصل عبر واتساب.`,
          "",
          "## حلول القطاعات والسوق الإماراتي والعربي",
          ...SOLUTIONS.map((s) => `- [${s.title}](${SITE_URL}/solutions/${s.slug}): ${s.subtitle}`),
          "",
          "## مقالات وأدلة المدونة",
          ...BLOG_POSTS.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.excerpt}`),
          "",
          "## Optional",
          `- [Sitemap XML](${SITE_URL}/sitemap.xml): خريطة جميع الصفحات العامة المفهرسة.`,
          `- [Robots.txt](${SITE_URL}/robots.txt): قواعد الزحف والفهرسة.`,
          "",
        ];

        return new Response(lines.join("\n"), {
          headers: {
            "content-type": "text/markdown; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
