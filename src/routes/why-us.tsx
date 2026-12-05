import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpLeft, Check } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { absoluteUrl } from "@/lib/site-url";
import { breadcrumbSchema, jsonLdScript, ogImageMeta, webPageSchema } from "@/lib/seo";

const TITLE = "لماذا تختار واجهة لتصميم موقعك في الإمارات والوطن العربي؟ | واجهة";
const DESC =
  "لا نعمل مع عشرين مشروعًا في الشهر. نأخذ عددًا محدودًا حتى يبقى كل قرار مدروسًا، وكل موقع ومتجر إلكتروني مصممًا على المقاس وبأعلى أداء لمحركات البحث.";

const REASONS = [
  {
    title: "تصميم على المقاس، لا قالب",
    desc: "نبدأ من هدفك وجمهورك، لا من قالب جاهز نغيّر ألوانه.",
  },
  {
    title: "أداء من أول ثانية",
    desc: "صور مضغوطة، كود خفيف، ونتيجة سريعة على شبكات الهاتف الضعيفة.",
  },
  {
    title: "متوافق مع كل الأجهزة",
    desc: "الهاتف والتابلت والكمبيوتر، تجربة مريحة وواضحة أينما كان الزائر.",
  },
  {
    title: "لا نختفي بعد التسليم",
    desc: "تعديلات وتحسينات ومساندة عند الحاجة، مع خطة تطوير واضحة.",
  },
];

export const Route = createFileRoute("/why-us")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: absoluteUrl("/why-us") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...ogImageMeta(undefined, TITLE),
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/why-us") }],
    scripts: [
      jsonLdScript(
        breadcrumbSchema([
          { name: "الرئيسية", path: "/" },
          { name: "لماذا نحن", path: "/why-us" },
        ]),
        webPageSchema({ path: "/why-us", name: TITLE, description: DESC }),
      ),
    ],
  }),
  component: WhyUsPage,
});

function WhyUsPage() {
  return (
    <SiteLayout>
      <section className="container-x pt-14 md:pt-20">
        <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "لماذا نحن" }]} />
        <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-[1.18] md:text-6xl">
          لماذا تختار واجهة لتصميم موقعك في الإمارات والوطن العربي؟
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-[1.75] text-muted-foreground md:text-lg">
          نركز على جودة التنفيذ لا كثرة المشاريع؛ كل موقع أو متجر إلكتروني نصممه على المقاس بسرعة
          فائقة، وتجربة مستخدم مدروسة، وتهيئة كاملة لتصدر نتائج بحث جوجل.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="hero" size="xl">
            <Link to="/contact">
              اطلب موقعك <ArrowUpLeft />
            </Link>
          </Button>
          <Button asChild variant="outline" size="xl" className="rounded-full">
            <Link to="/projects">شاهد أعمالنا</Link>
          </Button>
        </div>
      </section>

      <section className="container-x mt-12 md:mt-16">
        <div className="grid gap-4 sm:grid-cols-2">
          {REASONS.map((r) => (
            <article
              key={r.title}
              className="group rounded-[1.5rem] border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card md:p-8"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Check className="size-5" strokeWidth={2.4} />
              </span>
              <h2 className="mt-5 text-xl font-bold md:text-2xl">{r.title}</h2>
              <p className="mt-2.5 text-sm leading-[1.75] text-muted-foreground md:text-base">
                {r.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="container-x mt-16">
        <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-ink px-6 py-12 text-center text-ink-foreground md:py-14">
          <h2 className="text-2xl font-bold md:text-4xl">جاهز تبدأ مشروعك؟</h2>
          <p className="max-w-xl text-ink-foreground/70">
            أرسل لنا تفاصيل مشروعك، وسنعود إليك بخطة واضحة بالمحتوى والمراحل والسعر.
          </p>
          <Button asChild variant="hero" size="xl" className="mt-2">
            <Link to="/contact">
              اطلب عرض سعر <ArrowUpLeft />
            </Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
