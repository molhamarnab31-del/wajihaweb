import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpLeft, Globe2 } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { SOLUTIONS } from "@/lib/solutions-data";
import { siteQuery } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site-url";
import {
  breadcrumbSchema,
  itemListSchema,
  jsonLdScript,
  ogImageMeta,
  webPageSchema,
} from "@/lib/seo";

const TITLE = "حلول تصميم المواقع حسب القطاع والسوق الإماراتي والعربي | واجهة";
const DESC =
  "حلول مخصصة لتصميم وتطوير المواقع والمتاجر الإلكترونية في الإمارات والوطن العربي: شركات، عقارات، مطاعم وكافيهات، عيادات طبية، ومتاجر إلكترونية.";

export const Route = createFileRoute("/solutions/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...ogImageMeta(undefined, TITLE),
      { property: "og:url", content: absoluteUrl("/solutions") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/solutions") }],
    scripts: [
      jsonLdScript(
        breadcrumbSchema([
          { name: "الرئيسية", path: "/" },
          { name: "حلول القطاعات", path: "/solutions" },
        ]),
        itemListSchema({
          name: "حلول تصميم المواقع حسب القطاع",
          items: SOLUTIONS.map((s) => ({ name: s.title, path: `/solutions/${s.slug}` })),
        }),
        webPageSchema({ path: "/solutions", name: TITLE, description: DESC }),
      ),
    ],
  }),
  component: SolutionsIndex,
});

function SolutionsIndex() {
  return (
    <SiteLayout>
      <section className="container-x pt-12 md:pt-16">
        <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "حلول القطاعات" }]} />
        <div className="animate-rise mt-6 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-4 py-1.5 text-xs font-bold text-primary">
            <Globe2 className="size-4" /> الإمارات والوطن العربي
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">
            حلول تصميم المواقع والمتاجر حسب قطاع عملك
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            لكل قطاع طبيعته وعميله المثالي. نقدم حلولًا مصممة خصيصًا للسوق الإماراتي والعربي تساعدك
            على تصدر جوجل وتحويل الزوار إلى عملاء فعليين.
          </p>
        </div>
      </section>

      <section className="container-x mt-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.map((sol) => (
            <Link
              key={sol.slug}
              to="/solutions/$slug"
              params={{ slug: sol.slug }}
              className="group flex flex-col justify-between rounded-[1.75rem] border border-border bg-card p-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card"
            >
              <div>
                <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                  {sol.badge}
                </span>
                <h2 className="mt-4 text-xl font-bold leading-snug group-hover:text-primary">
                  {sol.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{sol.subtitle}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                استعرض التفاصيل
                <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x mt-16">
        <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-ink px-6 py-12 text-center text-ink-foreground md:py-16">
          <h2 className="text-2xl font-bold md:text-4xl">قطاعك غير مذكور في القائمة؟</h2>
          <p className="max-w-xl text-ink-foreground/70">
            نصمم مواقع ومنصات مخصصة لأي نشاط تجاري في الإمارات والوطن العربي. أخبرنا بفكرتك وسنجهز
            لك خطة وعرض سعر واضح.
          </p>
          <Button asChild variant="hero" size="xl" className="mt-2">
            <Link to="/contact">
              اطلب استشارة مجانية <ArrowUpLeft />
            </Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
