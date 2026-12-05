import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Calendar, Clock, FileText } from "lucide-react";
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
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/blog-data";
import { siteQuery } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site-url";
import { waLink } from "@/lib/whatsapp";
import {
  articleSchema,
  breadcrumbSchema,
  faqSchema,
  jsonLdScript,
  ogImageMeta,
  webPageSchema,
} from "@/lib/seo";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ context, params }) => {
    const post = getBlogPostBySlug(params.slug);
    if (!post) throw notFound();
    await context.queryClient.ensureQueryData(siteQuery);
    return post;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "المقال غير موجود" }, { name: "robots", content: "noindex" }] };
    }
    const path = `/blog/${loaderData.slug}`;
    return {
      meta: [
        { title: loaderData.metaTitle },
        { name: "description", content: loaderData.metaDescription },
        { property: "og:title", content: loaderData.metaTitle },
        { property: "og:description", content: loaderData.metaDescription },
        { property: "og:type", content: "article" },
        { property: "article:published_time", content: loaderData.datePublished },
        { name: "twitter:card", content: "summary_large_image" },
        ...ogImageMeta(undefined, loaderData.title),
        { property: "og:url", content: absoluteUrl(path) },
      ],
      links: [{ rel: "canonical", href: absoluteUrl(path) }],
      scripts: [
        jsonLdScript(
          articleSchema({
            path,
            headline: loaderData.title,
            description: loaderData.metaDescription,
            datePublished: loaderData.datePublished,
            keywords: loaderData.keywords,
          }),
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "المدونة", path: "/blog" },
            { name: loaderData.title, path },
          ]),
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
        <h1 className="text-3xl font-bold">المقال غير موجود</h1>
        <Button asChild variant="hero" size="xl" className="mt-8">
          <Link to="/blog">تصفح جميع المقالات</Link>
        </Button>
      </div>
    </SiteLayout>
  ),
  component: BlogPostPage,
});

function BlogPostPage() {
  const post = Route.useLoaderData();
  const { data: site } = useSuspenseQuery(siteQuery);
  const wa = site.settings?.whatsapp
    ? waLink(site.settings.whatsapp, `مرحبًا، قرأت مقال «${post.title}» وأرغب في استشارة لمشروعي.`)
    : null;
  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <SiteLayout>
      <article className="container-x pt-10 md:pt-14">
        <Breadcrumbs
          items={[
            { label: "الرئيسية", to: "/" },
            { label: "المدونة", to: "/blog" },
            { label: post.title },
          ]}
        />

        <header className="animate-rise mt-8 max-w-3xl">
          <span className="inline-block rounded-full bg-accent px-3.5 py-1 text-xs font-bold text-accent-foreground">
            {post.category}
          </span>
          <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">{post.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-4 text-primary" /> {post.datePublished}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-primary" /> {post.readTime}
            </span>
          </div>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_300px]">
          <div className="space-y-10">
            {post.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-24">
                <h2 className="text-2xl font-bold md:text-3xl">{sec.heading}</h2>
                <div className="mt-4 space-y-4 text-base leading-[1.9] text-foreground/85">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2.5 rounded-2xl border border-border bg-card p-5 text-sm leading-relaxed">
                    {sec.bullets.map((b, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {post.faqs.length > 0 && (
              <section className="pt-4">
                <h2 className="text-2xl font-bold md:text-3xl">أسئلة شائعة</h2>
                <Accordion type="single" collapsible className="mt-5 grid gap-3">
                  {post.faqs.map((f, i) => (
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
              </section>
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28 lg:h-fit">
            <div className="rounded-3xl border border-border bg-card p-6">
              <p className="text-sm font-bold">محتويات المقال</p>
              <nav className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                {post.sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="transition-colors hover:text-primary"
                  >
                    {sec.heading}
                  </a>
                ))}
              </nav>
            </div>

            {post.relatedSolutionSlug && post.relatedSolutionLabel && (
              <div className="rounded-3xl border border-primary/30 bg-primary/5 p-6">
                <p className="text-xs font-bold text-primary">خدمة ذات صلة</p>
                <p className="mt-2 font-bold leading-snug">{post.relatedSolutionLabel}</p>
                <Link
                  to="/solutions/$slug"
                  params={{ slug: post.relatedSolutionSlug }}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                >
                  استعرض التفاصيل <ArrowLeft className="size-4" />
                </Link>
              </div>
            )}

            <div className="rounded-3xl bg-ink p-6 text-ink-foreground">
              <p className="text-lg font-bold">تحتاج عرض سعر لموقعك؟</p>
              <p className="mt-2 text-xs leading-relaxed text-ink-foreground/70">
                أرسل فكرتك في سطرين وسنعود إليك بخطة واضحة وسعر مناسب لسوق الإمارات والوطن العربي.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Button asChild variant="hero" size="lg" className="w-full">
                  <Link to="/contact">
                    <FileText className="size-4" /> اطلب عرض سعر
                  </Link>
                </Button>
                {wa && (
                  <Button
                    asChild
                    size="lg"
                    className="w-full rounded-full bg-[#25D366] font-semibold text-[#06301a] shadow-none hover:bg-[#1fb959] hover:text-[#06301a]"
                  >
                    <a href={wa} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon className="size-4 text-[#06301a]" /> واتساب مباشر
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </article>

      <section className="container-x mt-20">
        <h2 className="text-2xl font-bold">مقالات أخرى قد تهمك</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {relatedPosts.map((rp) => (
            <Link
              key={rp.slug}
              to="/blog/$slug"
              params={{ slug: rp.slug }}
              className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
            >
              <span className="text-xs font-bold text-primary">{rp.category}</span>
              <p className="mt-2 font-bold leading-snug group-hover:text-primary">{rp.title}</p>
            </Link>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
