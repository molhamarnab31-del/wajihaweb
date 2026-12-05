import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { absoluteUrl } from "@/lib/site-url";
import { breadcrumbSchema, jsonLdScript, webPageSchema } from "@/lib/seo";

const TITLE = "سياسة الخصوصية — واجهة";
const DESC =
  "كيف نجمع بياناتك ونستخدمها ونحميها عند استخدامك موقع واجهة أو طلبك خدمات تصميم وتطوير المواقع.";

const SECTIONS = [
  {
    title: "البيانات التي نجمعها",
    body: "نجمع البيانات التي تقدمها لنا مباشرة عند التواصل معنا أو طلب خدمة، مثل الاسم ورقم الهاتف والبريد الإلكتروني وتفاصيل المشروع. كما قد نجمع بيانات تقنية أساسية عن زيارتك مثل نوع المتصفح والصفحات التي زرتها لتحسين تجربة الموقع.",
  },
  {
    title: "كيف نستخدم بياناتك",
    body: "نستخدم بياناتك للرد على استفساراتك، وتجهيز عروض الأسعار، وتنفيذ المشاريع المتفق عليها، والتواصل معك بشأن طلبك. لا نبيع بياناتك ولا نشاركها مع أطراف ثالثة لأغراض تسويقية.",
  },
  {
    title: "مشاركة البيانات",
    body: "قد نشارك الحد الأدنى من البيانات مع مزودي خدمات ضروريين لتشغيل الموقع (مثل خدمات الاستضافة والتحليلات)، وذلك ضمن الحدود اللازمة لتقديم الخدمة فقط.",
  },
  {
    title: "حماية البيانات",
    body: "نتخذ إجراءات تقنية وتنظيمية مناسبة لحماية بياناتك من الوصول غير المصرح به أو الفقدان أو التعديل، ونحتفظ بها فقط للمدة اللازمة لتحقيق الأغراض المذكورة.",
  },
  {
    title: "ملفات تعريف الارتباط (Cookies)",
    body: "قد يستخدم الموقع ملفات تعريف الارتباط لتحسين التصفح وتذكر تفضيلاتك. يمكنك تعطيلها من إعدادات المتصفح، مع العلم أن بعض ميزات الموقع قد تتأثر.",
  },
  {
    title: "حقوقك",
    body: "يحق لك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها في أي وقت. تواصل معنا عبر صفحة التواصل أو البريد الإلكتروني وسنستجيب لطلبك في أقرب وقت.",
  },
  {
    title: "التعديلات على هذه السياسة",
    body: "قد نحدّث هذه السياسة من وقت لآخر، وسننشر أي تغييرات على هذه الصفحة. استمرارك في استخدام الموقع بعد التحديث يعني موافقتك على النسخة المعدلة.",
  },
];

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: absoluteUrl("/privacy") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/privacy") }],
    scripts: [
      jsonLdScript(
        breadcrumbSchema([
          { name: "الرئيسية", path: "/" },
          { name: "سياسة الخصوصية", path: "/privacy" },
        ]),
        webPageSchema({ path: "/privacy", name: TITLE, description: DESC }),
      ),
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <SiteLayout>
      <section className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "سياسة الخصوصية" }]} />
          <h1 className="mt-4 text-3xl font-bold md:text-4xl">سياسة الخصوصية</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            خصوصيتك تهمنا. توضح هذه الصفحة كيف نتعامل مع بياناتك عند استخدامك موقعنا أو طلبك
            خدماتنا.
          </p>
          <div className="mt-10 space-y-8">
            {SECTIONS.map((s, i) => (
              <div key={i} className="rounded-2xl border border-border/60 bg-card p-6">
                <h2 className="text-lg font-bold">
                  {i + 1}. {s.title}
                </h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
