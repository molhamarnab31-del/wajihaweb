import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { absoluteUrl } from "@/lib/site-url";
import { breadcrumbSchema, jsonLdScript, webPageSchema } from "@/lib/seo";

const TITLE = "شروط الاستخدام — واجهة";
const DESC = "الشروط والأحكام التي تحكم استخدامك لموقع واجهة وطلب خدمات تصميم وتطوير المواقع.";

const SECTIONS = [
  {
    title: "القبول بالشروط",
    body: "باستخدامك هذا الموقع أو طلبك أيًا من خدماتنا، فأنت توافق على هذه الشروط. إذا كنت لا توافق على أي بند منها، يرجى التوقف عن استخدام الموقع.",
  },
  {
    title: "الخدمات",
    body: "نقدم خدمات تصميم وتطوير المواقع والمتاجر الإلكترونية والخدمات الرقمية ذات الصلة. تُحدد تفاصيل كل خدمة ومدتها وتكلفتها باتفاق مكتوب (عرض سعر أو عقد) بين الطرفين قبل بدء التنفيذ.",
  },
  {
    title: "الطلبات والمدفوعات",
    body: "يبدأ العمل على المشروع بعد تأكيد الطلب وسداد الدفعة المتفق عليها. الأسعار المعروضة في الموقع استرشادية وقد تتغير حسب متطلبات كل مشروع، والسعر النهائي هو ما يُحدد في عرض السعر.",
  },
  {
    title: "التعديلات والتسليم",
    body: "يشمل كل مشروع عددًا من جولات التعديل يُتفق عليه مسبقًا. أي تعديلات إضافية خارج نطاق الاتفاق قد تستلزم رسومًا إضافية ومدة إضافية. يُسلّم المشروع بعد اعتمادك النهائي واستكمال المستحقات.",
  },
  {
    title: "مسؤوليات العميل",
    body: "يلتزم العميل بتقديم المحتوى والمعلومات الصحيحة في الوقت المناسب، وبأن يكون المحتوى الذي يقدمه مملوكًا له أو مرخصًا له باستخدامه. تأخر تقديم المحتوى قد يؤدي لتأخر موعد التسليم.",
  },
  {
    title: "الملكية الفكرية",
    body: "تنتقل ملكية التصميم النهائي للعميل بعد سداد كامل المستحقات. نحتفظ بحق عرض المشروع في معرض أعمالنا ما لم يُتفق كتابيًا على غير ذلك.",
  },
  {
    title: "حدود المسؤولية",
    body: "نبذل جهدنا لتقديم خدمة عالية الجودة، ولا نتحمل مسؤولية الأضرار غير المباشرة أو فقدان الأرباح الناتجة عن استخدام الموقع أو الخدمات، أو عن خدمات الأطراف الثالثة مثل الاستضافة ومزودي الدفع.",
  },
  {
    title: "التعديلات على الشروط",
    body: "قد نحدّث هذه الشروط من وقت لآخر، وتسري النسخة المحدثة فور نشرها على هذه الصفحة.",
  },
];

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: absoluteUrl("/terms") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/terms") }],
    scripts: [
      jsonLdScript(
        breadcrumbSchema([
          { name: "الرئيسية", path: "/" },
          { name: "شروط الاستخدام", path: "/terms" },
        ]),
        webPageSchema({ path: "/terms", name: TITLE, description: DESC }),
      ),
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <SiteLayout>
      <section className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "شروط الاستخدام" }]} />
          <h1 className="mt-4 text-3xl font-bold md:text-4xl">شروط الاستخدام</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            تحكم هذه الشروط استخدامك لموقعنا وطلبك لخدماتنا. يرجى قراءتها بعناية.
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
