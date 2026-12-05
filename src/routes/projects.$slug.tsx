import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ExternalLink, MessageCircle, Sparkles } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Lightbox } from "@/components/site/Lightbox";
import { LiveDevicePreview } from "@/components/site/LiveDevicePreview";
import { Button } from "@/components/ui/button";
import { projectQuery, projectsQuery, servicesQuery, siteQuery } from "@/lib/queries";
import { projectWaMessage, waLink } from "@/lib/whatsapp";
import { supabase } from "@/integrations/supabase/client";
import { absoluteUrl } from "@/lib/site-url";
import { breadcrumbSchema, jsonLdScript, ogImageMeta, providerRef, webPageSchema } from "@/lib/seo";

function trackSimilarClick(projectId: string) {
  // fire-and-forget: لا يعطّل فتح واتساب
  void supabase
    .from("project_clicks")
    .insert({ project_id: projectId })
    .then(({ error }) => {
      if (error) console.warn("تعذر تسجيل النقرة:", error.message);
    });
}

export const Route = createFileRoute("/projects/$slug")({
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(projectsQuery),
      context.queryClient.ensureQueryData(servicesQuery),
    ]);
    return context.queryClient.ensureQueryData(projectQuery(params.slug));
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ title: "مشروع غير موجود" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.project;
    const title = `${p.title} — ${p.category?.name ?? "مشروع"} | واجهة`;
    const desc = p.short_description || p.description?.slice(0, 160) || p.title;
    const path = `/projects/${p.slug}`;
    const url = absoluteUrl(path);
    const meta = [
      { title },
      { name: "description", content: desc },
      { property: "og:title", content: title },
      { property: "og:description", content: desc },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      ...ogImageMeta(p.cover_image, p.title),
      { property: "og:url", content: url },
    ];
    const coverImage = p.cover_image
      ? p.cover_image.startsWith("http")
        ? p.cover_image
        : absoluteUrl(p.cover_image)
      : null;
    return {
      meta,
      links: [{ rel: "canonical", href: url }],
      scripts: [
        jsonLdScript(
          {
            "@type": "CreativeWork",
            "@id": `${url}#project`,
            name: p.title,
            description: desc,
            url,
            ...(coverImage ? { image: coverImage, thumbnailUrl: coverImage } : {}),
            ...(p.website_url ? { sameAs: [p.website_url] } : {}),
            ...(p.keywords?.length ? { keywords: p.keywords.join(", ") } : {}),
            ...(p.technologies?.length
              ? { about: p.technologies.map((t) => ({ "@type": "Thing", name: t })) }
              : {}),
            datePublished: p.created_at,
            ...(p.website_type || p.category?.name
              ? { genre: p.website_type ?? p.category?.name }
              : {}),
            creator: providerRef(),
            inLanguage: "ar",
          },
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "أعمالنا", path: "/projects" },
            { name: p.title, path },
          ]),
          webPageSchema({ path, name: title, description: desc }),
        ),
      ],
    };
  },
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-x py-32 text-center">
        <h1 className="text-3xl font-bold">المشروع غير موجود</h1>
        <Button asChild variant="hero" className="mt-6">
          <Link to="/projects">تصفح المشاريع</Link>
        </Button>
      </div>
    </SiteLayout>
  ),
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="container-x py-32 text-center text-muted-foreground">
        تعذر تحميل المشروع: {(error as Error).message}
      </div>
    </SiteLayout>
  ),
  component: ProjectPage,
});

function ProjectPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(projectQuery(slug));
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data: allServices } = useSuspenseQuery(servicesQuery);
  const { project: p, images } = data;
  const relatedServices = allServices.slice(0, 3);
  const [lb, setLb] = useState<number | null>(null);
  const gallery = images.map((i) => i.image_url);
  const waHref = waLink(site.settings?.whatsapp ?? "", projectWaMessage(p.title));

  const info = [
    { l: "السنة", v: p.year },
    { l: "نوع الموقع", v: p.website_type },
    { l: "التصنيف", v: p.category?.name },
  ].filter((x) => x.v);

  return (
    <SiteLayout whatsappMessage={projectWaMessage(p.title)}>
      <section className="container-x pt-8 md:pt-12">
        <Breadcrumbs
          items={[
            { label: "الرئيسية", to: "/" },
            { label: "أعمالنا", to: "/projects" },
            { label: p.title },
          ]}
        />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="animate-rise">
            {p.category && (
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                {p.category.name}
              </span>
            )}
            <h1 className="mt-4 text-4xl font-bold md:text-6xl">{p.title}</h1>
            {p.short_description && (
              <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{p.short_description}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {p.website_url && (
              <Button asChild variant="soft" size="xl">
                <a href={p.website_url} target="_blank" rel="noopener noreferrer">
                  زيارة الموقع <ExternalLink />
                </a>
              </Button>
            )}
            <Button asChild variant="hero" size="xl">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackSimilarClick(p.id)}
              >
                <Sparkles /> أريد موقعًا مشابهًا
              </a>
            </Button>
          </div>
        </div>
      </section>

      {p.website_url ? (
        <LiveDevicePreview
          url={p.website_url}
          title={p.title}
          coverImage={p.cover_image}
          canEmbed={data.canEmbed}
        />
      ) : p.cover_image ? (
        <section className="container-x mt-10">
          <div className="overflow-hidden rounded-[2rem] border border-border bg-muted shadow-card">
            <img
              src={p.cover_image}
              alt={p.title}
              className="max-h-[720px] w-full object-cover object-top"
            />
          </div>
        </section>
      ) : null}

      <section className="container-x mt-12 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">عن المشروع</h2>
          <div className="mt-5 text-base leading-[1.75] whitespace-pre-line text-muted-foreground">
            {p.description || p.short_description}
          </div>
        </div>
        <aside className="h-fit rounded-3xl border border-border bg-card p-6 lg:sticky lg:top-28">
          <h3 className="text-lg font-bold">معلومات المشروع</h3>
          <dl className="mt-4 divide-y divide-border text-sm">
            {info.map((x) => (
              <div key={x.l} className="flex justify-between py-3">
                <dt className="text-muted-foreground">{x.l}</dt>
                <dd className="font-bold">{x.v}</dd>
              </div>
            ))}
          </dl>
          {p.technologies.length > 0 && (
            <>
              <p className="mt-4 text-sm text-muted-foreground">التقنيات المستخدمة</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {p.technologies.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-secondary px-3 py-1 text-xs font-bold"
                    dir="ltr"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </>
          )}
        </aside>
      </section>

      {gallery.length > 0 && (
        <section className="container-x mt-16">
          <h2 className="text-2xl font-bold md:text-3xl">معرض الصور</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((src, i) => (
              <button
                key={src}
                onClick={() => setLb(i)}
                className="group overflow-hidden rounded-2xl border border-border bg-muted"
              >
                <img
                  src={src}
                  alt={`${p.title} ${i + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="container-x mt-16">
        <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-ink px-6 py-12 text-center text-ink-foreground">
          <h2 className="text-2xl font-bold md:text-4xl">أعجبك هذا التصميم؟</h2>
          <p className="text-ink-foreground/70">احصل على موقع مشابه مصمم خصيصًا لمشروعك.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild variant="hero" size="xl">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackSimilarClick(p.id)}
              >
                <MessageCircle /> أريد موقعًا مشابهًا
              </a>
            </Button>
            {p.website_url && (
              <Button
                asChild
                variant="soft"
                size="xl"
                className="!border !border-white/20 !bg-white/10 !text-white hover:!bg-white/20"
              >
                <a href={p.website_url} target="_blank" rel="noopener noreferrer">
                  زيارة الموقع <ExternalLink />
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>

      {relatedServices.length > 0 && (
        <section className="container-x mt-16">
          <h2 className="text-2xl font-bold">خدمات نقدمها لمشروعك</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {relatedServices.map((srv) => (
              <Link
                key={srv.id}
                to="/services/$slug"
                params={{ slug: srv.slug }}
                className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <p className="font-bold group-hover:text-primary">{srv.title}</p>
                {srv.short_description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {srv.short_description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Lightbox images={gallery} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </SiteLayout>
  );
}
