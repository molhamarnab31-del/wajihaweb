import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, FileText, PackageCheck } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { projectsQuery, serviceQuery, servicesQuery, siteQuery } from "@/lib/queries";
import { serviceIcon } from "@/lib/service-icons";
import { CATEGORY_LABEL, type ServiceCategory } from "@/lib/services-data";
import { serviceWaMessage, waLink } from "@/lib/whatsapp";
import { absoluteUrl } from "@/lib/site-url";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import {
  AREA_SERVED,
  breadcrumbSchema,
  faqSchema,
  jsonLdScript,
  ogImageMeta,
  providerRef,
  webPageSchema,
} from "@/lib/seo";

export const Route = createFileRoute("/services/$slug")({
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(servicesQuery),
      context.queryClient.ensureQueryData(projectsQuery),
    ]);
    return context.queryClient.ensureQueryData(serviceQuery(params.slug));
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ title: "الخدمة غير موجودة" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.title} — خدماتنا | واجهة`;
    const desc =
      loaderData.short_description || loaderData.description?.slice(0, 160) || loaderData.title;
    const path = `/services/${loaderData.slug}`;
    const crumbs = [
      { name: "الرئيسية", path: "/" },
      { name: "الخدمات", path: "/services" },
      { name: loaderData.title, path },
    ];
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...ogImageMeta(undefined, title),
        { property: "og:url", content: absoluteUrl(path) },
      ],
      links: [{ rel: "canonical", href: absoluteUrl(path) }],
      scripts: [
        jsonLdScript(
          {
            "@type": "Service",
            "@id": `${absoluteUrl(path)}#service`,
            name: loaderData.title,
            description: desc,
            serviceType: loaderData.title,
            url: absoluteUrl(path),
            provider: providerRef(),
            areaServed: AREA_SERVED,
            inLanguage: "ar",
            ...(loaderData.technologies?.length
              ? { keywords: loaderData.technologies.join(", ") }
              : {}),
          },
          breadcrumbSchema(crumbs),
          faqSchema(loaderData.faqs ?? []),
          webPageSchema({ path, name: title, description: desc }),
        ),
      ],
    };
  },
  notFoundComponent: NotFound,
  errorComponent: NotFound,
  component: ServiceDetail,
});

function NotFound() {
  return (
    <SiteLayout>
      <div className="container-x py-24 text-center">
        <h1 className="text-3xl font-bold">الخدمة غير موجودة</h1>
        <Button asChild variant="hero" size="xl" className="mt-8">
          <Link to="/services">تصفح جميع الخدمات</Link>
        </Button>
      </div>
    </SiteLayout>
  );
}

function ServiceDetail() {
  const { slug } = Route.useParams();
  const { data: s } = useSuspenseQuery(serviceQuery(slug));
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data: all } = useSuspenseQuery(servicesQuery);
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const Icon = serviceIcon(s.icon);
  const wa = site.settings?.whatsapp
    ? waLink(site.settings.whatsapp, s.whatsapp_message || serviceWaMessage(s.title))
    : null;
  const related = all.filter((x) => x.category === s.category && x.id !== s.id).slice(0, 3);
  const sampleProjects = (
    projects.filter((p) => p.is_featured).length ? projects.filter((p) => p.is_featured) : projects
  ).slice(0, 3);

  const Actions = ({
    className = "",
    onDark = false,
  }: {
    className?: string;
    onDark?: boolean;
  }) => (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <Button asChild variant="hero" size="xl">
        <Link to="/contact" search={{ service: s.title }}>
          <FileText className="size-5" /> اطلب عرض سعر
        </Link>
      </Button>
      {wa && (
        <Button
          asChild
          size="xl"
          className={
            onDark
              ? "rounded-full bg-[#25D366] font-semibold text-[#06301a] shadow-none hover:bg-[#1fb959] hover:text-[#06301a]"
              : "rounded-full border border-[#25D366]/40 bg-[#25D366]/15 font-semibold text-white hover:bg-[#25D366] hover:text-[#06301a]"
          }
        >
          <a href={wa} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className={onDark ? "size-5 text-[#06301a]" : "size-5 text-[#25D366]"} />{" "}
            تواصل عبر WhatsApp
          </a>
        </Button>
      )}
    </div>
  );

  return (
    <SiteLayout>
      <section className="container-x pt-10 md:pt-14">
        <Breadcrumbs
          items={[
            { label: "الرئيسية", to: "/" },
            { label: "الخدمات", to: "/services" },
            { label: s.title },
          ]}
        />
        <div className="animate-rise mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-card">
                <Icon className="size-7" aria-hidden />
              </span>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
                {CATEGORY_LABEL[s.category as ServiceCategory] ?? s.category}
              </span>
            </div>
            <h1 className="mt-6 text-4xl font-bold leading-tight md:text-5xl">{s.title}</h1>
            {s.short_description && (
              <p className="mt-4 text-lg text-foreground/80">{s.short_description}</p>
            )}
            {s.description && (
              <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
                {s.description}
              </p>
            )}
            <Actions className="mt-8" />
          </div>
          {s.features.length > 0 && (
            <div className="rounded-3xl border border-border bg-card p-7 shadow-card">
              <h2 className="text-lg font-bold">مميزات الخدمة</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {s.features.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                      <Check className="size-3.5" />
                    </span>
                    <span className="text-sm leading-relaxed">{f}</span>
                  </li>
                ))}
              </ul>
              {s.technologies.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
                  {s.technologies.map((t) => (
                    <span
                      key={t}
                      dir="ltr"
                      className="rounded-full bg-secondary px-3 py-1 text-xs font-medium"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {s.deliverables.length > 0 && (
        <section className="container-x mt-20">
          <p className="text-sm font-bold text-primary">ما الذي ستحصل عليه</p>
          <h2 className="mt-2 text-3xl font-bold md:text-4xl">تسليمات واضحة ومضمونة</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {s.deliverables.map((d) => (
              <div
                key={d}
                className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:border-primary/40"
              >
                <PackageCheck className="size-6 shrink-0 text-primary" aria-hidden />
                <span className="leading-relaxed">{d}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {s.process_steps.length > 0 && (
        <section className="container-x mt-20">
          <p className="text-sm font-bold text-primary">طريقة التنفيذ</p>
          <h2 className="mt-2 text-3xl font-bold md:text-4xl">كيف ننفّذ الخدمة؟</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {s.process_steps.map((st, i) => (
              <li key={i} className="relative rounded-3xl border border-border bg-card p-6">
                <span className="font-mono text-4xl font-bold text-primary/20">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-lg font-bold">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{st.desc}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {s.faqs.length > 0 && (
        <section className="container-x mt-20">
          <div className="mx-auto max-w-3xl">
            <p className="text-center text-sm font-bold text-primary">أسئلة شائعة</p>
            <h2 className="mt-2 text-center text-3xl font-bold md:text-4xl">أسئلة حول {s.title}</h2>
            <Accordion type="single" collapsible className="mt-8 grid gap-3">
              {s.faqs.map((f, i) => (
                <AccordionItem
                  key={i}
                  value={`f${i}`}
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

      <section className="container-x mt-20">
        <div className="rounded-[2rem] bg-ink px-6 py-14 text-center text-ink-foreground md:px-16 md:py-16">
          <h2 className="text-3xl font-bold md:text-4xl">جاهز تبدأ خدمة {s.title}؟</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-ink-foreground/70">
            أرسل لنا تفاصيل مشروعك وسنرد عليك بعرض سعر مناسب.
          </p>
          <Actions className="mt-8 justify-center" onDark />
        </div>
      </section>

      {sampleProjects.length > 0 && (
        <section className="container-x mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-primary">من أعمالنا المنفذة</p>
              <h2 className="mt-1 text-2xl font-bold md:text-3xl">نماذج مواقع ومتاجر صممناها</h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
            >
              تصفح جميع الأعمال <ArrowLeft className="size-4" />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {sampleProjects.map((p) => (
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

      {related.length > 0 && (
        <section className="container-x mt-20">
          <h2 className="text-2xl font-bold">خدمات ذات صلة</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {related.map((r) => {
              const RI = serviceIcon(r.icon);
              return (
                <Link
                  key={r.id}
                  to="/services/$slug"
                  params={{ slug: r.slug }}
                  className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-all hover:border-primary/40"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <RI className="size-5" />
                  </span>
                  <span className="flex-1 font-bold">{r.title}</span>
                  <ArrowLeft className="size-4 text-primary transition-transform group-hover:-translate-x-1" />
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
