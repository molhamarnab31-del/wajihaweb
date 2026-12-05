import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, FileText, PackageCheck } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getSolutionBySlug, SOLUTIONS } from "@/lib/solutions-data";
import { projectsQuery, siteQuery } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site-url";
import { serviceWaMessage, waLink } from "@/lib/whatsapp";
import {
  AREA_SERVED,
  breadcrumbSchema,
  faqSchema,
  jsonLdScript,
  ogImageMeta,
  providerRef,
  webPageSchema,
} from "@/lib/seo";

export const Route = createFileRoute("/solutions/$slug")({
  loader: async ({ context, params }) => {
    const solution = getSolutionBySlug(params.slug);
    if (!solution) throw notFound();
    await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(projectsQuery),
    ]);
    return solution;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "الصفحة غير موجودة" }, { name: "robots", content: "noindex" }] };
    }
    const path = `/solutions/${loaderData.slug}`;
    const crumbs = [
      { name: "الرئيسية", path: "/" },
      { name: "حلول القطاعات", path: "/solutions" },
      { name: loaderData.title, path },
    ];
    return {
      meta: [
        { title: loaderData.metaTitle },
        { name: "description", content: loaderData.metaDescription },
        { property: "og:title", content: loaderData.metaTitle },
        { property: "og:description", content: loaderData.metaDescription },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...ogImageMeta(undefined, loaderData.metaTitle),
        { property: "og:url", content: absoluteUrl(path) },
      ],
      links: [{ rel: "canonical", href: absoluteUrl(path) }],
      scripts: [
        jsonLdScript(
          {
            "@type": "Service",
            "@id": `${absoluteUrl(path)}#service`,
            name: loaderData.title,
            description: loaderData.metaDescription,
            serviceType: loaderData.title,
            url: absoluteUrl(path),
            provider: providerRef(),
            areaServed: AREA_SERVED,
            inLanguage: "ar",
            keywords: loaderData.keywords.join(", "),
          },
          breadcrumbSchema(crumbs),
          faqSchema(loaderData.faqs),
          webPageSchema({
            path,
            name: loaderData.metaTitle,
            description: loaderData.metaDescription,
          }),
        ),
      ],
    };
  },
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-x py-24 text-center">
        <h1 className="text-3xl font-bold">الصفحة غير موجودة</h1>
        <Button asChild variant="hero" size="xl" className="mt-8">
          <Link to="/solutions">تصفح جميع الحلول</Link>
        </Button>
      </div>
    </SiteLayout>
  ),
  component: SolutionDetailPage,
});

function SolutionDetailPage() {
  const sol = Route.useLoaderData();
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data: projects } = useSuspenseQuery(projectsQuery);

  const wa = site.settings?.whatsapp
    ? waLink(site.settings.whatsapp, serviceWaMessage(sol.title))
    : null;
  const others = SOLUTIONS.filter((s) => s.slug !== sol.slug).slice(0, 3);
  const featured = (
    projects.filter((p) => p.is_featured).length ? projects.filter((p) => p.is_featured) : projects
  ).slice(0, 3);

  return (
    <SiteLayout whatsappMessage={serviceWaMessage(sol.title)}>
      <section className="container-x pt-10 md:pt-14">
        <Breadcrumbs
          items={[
            { label: "الرئيسية", to: "/" },
            { label: "حلول القطاعات", to: "/solutions" },
            { label: sol.title },
          ]}
        />
        <div className="animate-rise mt-8 max-w-4xl">
          <span className="inline-block rounded-full bg-accent px-3.5 py-1 text-xs font-bold text-accent-foreground">
            {sol.badge}
          </span>
          <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">{sol.h1}</h1>
          <p className="mt-4 text-lg leading-relaxed text-foreground/80">{sol.subtitle}</p>
          <p className="mt-4 text-base leading-[1.85] text-muted-foreground">{sol.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="hero" size="xl">
              <Link to="/contact" search={{ service: sol.title }}>
                <FileText className="size-5" /> اطلب عرض سعر الآن
              </Link>
            </Button>
            {wa && (
              <Button
                asChild
                size="xl"
                className="rounded-full border border-[#25D366]/40 bg-[#25D366]/15 font-semibold text-white hover:bg-[#25D366] hover:text-[#06301a]"
              >
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-5 text-[#25D366]" /> تواصل عبر WhatsApp
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="container-x mt-16">
        <p className="text-sm font-bold text-primary">ما الذي يميز حلنا</p>
        <h2 className="mt-2 text-2xl font-bold md:text-4xl">مصمم لنتائج حقيقية في السوق</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {sol.highlights.map((item) => (
            <article
              key={item.title}
              className="rounded-3xl border border-border bg-card p-6 transition-all hover:border-primary/40 hover:shadow-card md:p-7"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                <Check className="size-5" />
              </span>
              <h3 className="mt-4 text-xl font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container-x mt-16">
        <p className="text-sm font-bold text-primary">ما الذي ستحصل عليه</p>
        <h2 className="mt-2 text-2xl font-bold md:text-4xl">تسليمات واضحة وجاهزة للإطلاق</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sol.deliverables.map((d) => (
            <div
              key={d}
              className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5"
            >
              <PackageCheck className="size-6 shrink-0 text-primary" aria-hidden />
              <span className="text-sm leading-relaxed">{d}</span>
            </div>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-x mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-primary">نماذج من أعمالنا</p>
              <h2 className="mt-1 text-2xl font-bold md:text-3xl">مشاريع صممناها وطورناها</h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
            >
              كل الأعمال <ArrowLeft className="size-4" />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {featured.map((p) => (
              <Link
                key={p.id}
                to="/projects/$slug"
                params={{ slug: p.slug }}
                className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card"
              >
                {p.cover_image && (
                  <div className="aspect-[16/10] overflow-hidden bg-muted">
                    <img
                      src={p.cover_image}
                      alt={p.title}
                      loading="lazy"
                      className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="p-4">
                  <p className="font-bold group-hover:text-primary">{p.title}</p>
                  {p.short_description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {p.short_description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {sol.faqs.length > 0 && (
        <section className="container-x mt-16">
          <div className="mx-auto max-w-3xl">
            <p className="text-center text-sm font-bold text-primary">أسئلة شائعة</p>
            <h2 className="mt-2 text-center text-2xl font-bold md:text-4xl">
              إجابات حول {sol.title}
            </h2>
            <Accordion type="single" collapsible className="mt-8 grid gap-3">
              {sol.faqs.map((f, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="rounded-2xl border border-border bg-card px-5"
                >
                  <AccordionTrigger className="text-right text-base font-semibold hover:no-underline">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="leading-relaxed text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}

      <section className="container-x mt-16">
        <div className="rounded-[2rem] bg-ink px-6 py-12 text-center text-ink-foreground md:px-14 md:py-16">
          <h2 className="text-2xl font-bold md:text-4xl">جاهز لإطلاق مشروعك؟</h2>
          <p className="mx-auto mt-3 max-w-xl text-ink-foreground/70">
            تواصل معنا اليوم واحصل على خطة واضحة وعرض سعر مفصل لموقعك في الإمارات أو أي دولة عربية.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild variant="hero" size="xl">
              <Link to="/contact" search={{ service: sol.title }}>
                <FileText className="size-5" /> اطلب عرض سعر
              </Link>
            </Button>
            {wa && (
              <Button
                asChild
                size="xl"
                className="rounded-full bg-[#25D366] font-semibold text-[#06301a] shadow-none hover:bg-[#1fb959] hover:text-[#06301a]"
              >
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-5 text-[#06301a]" /> تواصل عبر WhatsApp
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="container-x mt-16">
        <h2 className="text-2xl font-bold">حلول أخرى قد تهمك</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {others.map((o) => (
            <Link
              key={o.slug}
              to="/solutions/$slug"
              params={{ slug: o.slug }}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 transition-all hover:border-primary/40"
            >
              <span className="font-bold group-hover:text-primary">{o.title}</span>
              <ArrowLeft className="size-4 shrink-0 text-primary transition-transform group-hover:-translate-x-1" />
            </Link>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
