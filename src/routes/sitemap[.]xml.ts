import { createFileRoute } from "@tanstack/react-router";
import { publicClient } from "@/lib/public.server";
import { SITE_URL } from "@/lib/site-url";
import { SOLUTIONS } from "@/lib/solutions-data";
import { BLOG_POSTS } from "@/lib/blog-data";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        void request;
        const origin = SITE_URL;
        const db = publicClient();
        const { data } = await db
          .from("projects")
          .select("slug,updated_at")
          .eq("is_published", true);
        const { data: services } = await db
          .from("services")
          .select("slug,updated_at")
          .eq("is_active", true);
        const urls = [
          { loc: "/", lastmod: undefined as string | undefined },
          { loc: "/projects" },
          { loc: "/services" },
          { loc: "/solutions" },
          { loc: "/blog" },
          { loc: "/contact" },
          { loc: "/why-us" },
          { loc: "/faqs" },
          ...SOLUTIONS.map((s) => ({
            loc: `/solutions/${encodeURIComponent(s.slug)}`,
          })),
          ...BLOG_POSTS.map((b) => ({
            loc: `/blog/${encodeURIComponent(b.slug)}`,
            lastmod: b.datePublished,
          })),
          ...(services ?? []).map((s) => ({
            loc: `/services/${encodeURIComponent(s.slug)}`,
            lastmod: s.updated_at,
          })),
          ...(data ?? []).map((p) => ({
            loc: `/projects/${encodeURIComponent(p.slug)}`,
            lastmod: p.updated_at,
          })),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${origin}${u.loc}</loc>${"lastmod" in u && u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n")}
</urlset>`;
        return new Response(xml, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
