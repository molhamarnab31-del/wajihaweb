import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, BookOpen, Calendar, Clock } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { BLOG_POSTS } from "@/lib/blog-data";
import { siteQuery } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site-url";
import {
  breadcrumbSchema,
  itemListSchema,
  jsonLdScript,
  ogImageMeta,
  webPageSchema,
} from "@/lib/seo";

const TITLE = "المدونة — أدلة تصميم المواقع والمتاجر والسيو في الإمارات والوطن العربي | واجهة";
const DESC =
  "مقالات وأدلة عملية عن تكلفة تصميم المواقع، إنشاء المتاجر الإلكترونية في الإمارات والوطن العربي، المقارنات، وتحسين محركات البحث SEO لرفع مبيعات مشروعك.";

export const Route = createFileRoute("/blog/")({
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
      { property: "og:url", content: absoluteUrl("/blog") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/blog") }],
    scripts: [
      jsonLdScript(
        breadcrumbSchema([
          { name: "الرئيسية", path: "/" },
          { name: "المدونة", path: "/blog" },
        ]),
        itemListSchema({
          name: "مقالات مدونة واجهة",
          items: BLOG_POSTS.map((p) => ({ name: p.title, path: `/blog/${p.slug}` })),
        }),
        webPageSchema({ path: "/blog", name: TITLE, description: DESC }),
      ),
    ],
  }),
  component: BlogIndexPage,
});

function BlogIndexPage() {
  const categories = useMemo(
    () => ["الكل", ...Array.from(new Set(BLOG_POSTS.map((p) => p.category)))],
    [],
  );
  const [selected, setSelected] = useState("الكل");
  const posts = useMemo(
    () => (selected === "الكل" ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.category === selected)),
    [selected],
  );

  return (
    <SiteLayout>
      <section className="container-x pt-12 md:pt-16">
        <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "المدونة" }]} />
        <div className="animate-rise mt-6 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-4 py-1.5 text-xs font-bold text-primary">
            <BookOpen className="size-4" /> مدونة واجهة
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">
            أدلة عملية لتصميم المواقع والمتاجر وتصدّر جوجل
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            محتوى عربي عملي يركز على السوق الإماراتي والعربي: تكاليف تصميم المواقع، اختيار منصة
            التجارة الإلكترونية، وخطوات تحسين محركات البحث SEO.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selected === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelected(cat)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      <section className="container-x mt-10">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col justify-between rounded-[1.75rem] border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card"
            >
              <div>
                <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                  {post.category}
                </span>
                <h2 className="mt-4 text-xl font-bold leading-snug">
                  <Link
                    to="/blog/$slug"
                    params={{ slug: post.slug }}
                    className="transition-colors group-hover:text-primary"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" /> {post.datePublished}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" /> {post.readTime}
                  </span>
                </div>
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="inline-flex items-center gap-1 font-bold text-primary"
                >
                  اقرأ المقال <ArrowLeft className="size-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
