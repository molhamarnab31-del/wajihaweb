import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ServiceCard } from "@/components/site/ServiceCard";
import { ServiceAdvisor } from "@/components/site/ServiceAdvisor";
import { Button } from "@/components/ui/button";
import { servicesQuery, siteQuery } from "@/lib/queries";
import { CATEGORIES, type ServiceCategory } from "@/lib/services-data";
import { absoluteUrl } from "@/lib/site-url";
import { itemListSchema, jsonLdScript, ogImageMeta, webPageSchema } from "@/lib/seo";

const TITLE = "خدمات تصميم وتطوير المواقع والمتاجر الإلكترونية في الإمارات والوطن العربي | واجهة";
const DESC =
  "خدمات متكاملة لتطوير مشروعك الرقمي في الإمارات والوطن العربي: تصميم مواقع، متاجر إلكترونية، تطبيقات جوال، UI/UX، تحسين محركات البحث SEO، ودمج الذكاء الاصطناعي.";

export const Route = createFileRoute("/services/")({
  loader: async ({ context }) => {
    const [, services] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(servicesQuery),
    ]);
    return { services };
  },
  head: ({ loaderData }) => {
    const services = loaderData?.services ?? [];
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: "خدماتنا — خدمات متكاملة لتطوير مشروعك الرقمي" },
        {
          property: "og:description",
          content:
            "خدمات احترافية في التطوير والتسويق والتصميم والدعم لتحويل فكرتك إلى مشروع رقمي ناجح.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...ogImageMeta(undefined, TITLE),
        { property: "og:url", content: absoluteUrl("/services") },
      ],
      links: [{ rel: "canonical", href: absoluteUrl("/services") }],
      scripts: [
        jsonLdScript(
          itemListSchema({
            name: "خدمات واجهة",
            items: services.map((s) => ({ name: s.title, path: `/services/${s.slug}` })),
          }),
          webPageSchema({ path: "/services", name: TITLE, description: DESC }),
        ),
      ],
    };
  },
  errorComponent: () => (
    <SiteLayout>
      <p className="container-x py-20 text-center">تعذر تحميل الخدمات، حاول لاحقًا.</p>
    </SiteLayout>
  ),
  component: Services,
});

function Services() {
  const { data: services } = useSuspenseQuery(servicesQuery);
  const [cat, setCat] = useState<"all" | ServiceCategory>("all");
  const list = useMemo(
    () => (cat === "all" ? services : services.filter((s) => s.category === cat)),
    [cat, services],
  );

  return (
    <SiteLayout>
      <section className="container-x pt-14 md:pt-20">
        <div className="animate-rise max-w-3xl">
          <p className="text-sm font-bold text-primary">خدمات متكاملة في الإمارات والوطن العربي</p>
          <h1 className="mt-2 text-4xl font-bold leading-tight md:text-6xl">
            خدمات تصميم وتطوير المواقع والمتاجر الإلكترونية
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            نقدم مجموعة شاملة من الخدمات لتحويل فكرتك إلى مشروع رقمي احترافي، سريع، متطور وقابل
            للنمو.
          </p>
          <Button asChild variant="hero" size="xl" className="mt-8">
            <Link to="/contact">اطلب خدمتك الآن</Link>
          </Button>
        </div>
      </section>

      <ServiceAdvisor />

      <section aria-labelledby="services-list" className="container-x mt-14">
        <h2 id="services-list" className="sr-only">
          قائمة الخدمات
        </h2>
        <div
          role="tablist"
          aria-label="تصنيفات الخدمات"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]"
        >
          {CATEGORIES.map((c) => {
            const count =
              c.id === "all" ? services.length : services.filter((s) => s.category === c.id).length;
            const on = cat === c.id;
            return (
              <button
                key={c.id}
                role="tab"
                aria-selected={on}
                onClick={() => setCat(c.id)}
                className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-300 ${
                  on
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {c.label} <span className="ms-1 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>

        <div key={cat} className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => (
            <ServiceCard key={s.id} service={s} index={i} />
          ))}
        </div>
        {list.length === 0 && (
          <p className="py-16 text-center text-muted-foreground">
            لا توجد خدمات في هذا التصنيف حاليًا.
          </p>
        )}
      </section>

      <section className="container-x mt-20">
        <div className="rounded-[2rem] bg-ink px-6 py-14 text-center text-ink-foreground md:px-16 md:py-20">
          <h2 className="text-3xl font-bold md:text-5xl">لديك مشروع أو فكرة؟</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-ink-foreground/70">
            دعنا نحول فكرتك إلى واقع رقمي.
          </p>
          <Button asChild variant="hero" size="xl" className="mt-8">
            <Link to="/contact">ابدأ مشروعك الآن</Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
