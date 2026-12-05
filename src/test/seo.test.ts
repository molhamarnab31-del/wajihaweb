import { describe, expect, it } from "vitest";
import {
  AREA_SERVED,
  articleSchema,
  ogImageMeta,
  organizationSchema,
} from "@/lib/seo";
import { SOLUTIONS, getSolutionBySlug } from "@/lib/solutions-data";
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/blog-data";

describe("SEO & content modules", () => {
  it("targets UAE and the Arab world in organization schema", () => {
    const org = organizationSchema({ site_name: "واجهة" });
    expect(org["areaServed"]).toEqual(AREA_SERVED);
    const names = AREA_SERVED.map((a) => a["name"]);
    expect(names).toContain("الإمارات العربية المتحدة");
    expect(names).toContain("دبي");
    expect(names).toContain("أبوظبي");
    expect(names).toContain("الوطن العربي");
  });

  it("produces valid default Open Graph & Twitter image tags", () => {
    const meta = ogImageMeta();
    expect(meta.find((m) => m.property === "og:image")?.content).toMatch(/\/og-image\.png$/);
    expect(meta.find((m) => m.name === "twitter:image")?.content).toMatch(/\/og-image\.png$/);
  });

  it("builds BlogPosting JSON-LD schema for blog articles", () => {
    const post = BLOG_POSTS[0];
    const schema = articleSchema({
      path: `/blog/${post.slug}`,
      headline: post.title,
      description: post.metaDescription,
      datePublished: post.datePublished,
      keywords: post.keywords,
    });
    expect(schema["@type"]).toBe("BlogPosting");
    expect(schema["inLanguage"]).toBe("ar");
    expect(schema["headline"]).toBe(post.title);
  });

  it("has valid unique UAE & sector solution landing pages", () => {
    const slugs = new Set(SOLUTIONS.map((s) => s.slug));
    expect(slugs.size).toBe(SOLUTIONS.length);
    expect(getSolutionBySlug("uae-web-design")).toBeDefined();
    expect(getSolutionBySlug("ecommerce-uae")).toBeDefined();
    for (const sol of SOLUTIONS) {
      expect(sol.metaTitle.length).toBeGreaterThan(15);
      expect(sol.metaDescription.length).toBeGreaterThan(50);
      expect(sol.faqs.length).toBeGreaterThan(0);
    }
  });

  it("has valid unique Arabic SEO blog posts", () => {
    const slugs = new Set(BLOG_POSTS.map((p) => p.slug));
    expect(slugs.size).toBe(BLOG_POSTS.length);
    expect(getBlogPostBySlug("website-cost-uae-2026")).toBeDefined();
    for (const post of BLOG_POSTS) {
      expect(post.sections.length).toBeGreaterThanOrEqual(3);
      expect(post.keywords.length).toBeGreaterThanOrEqual(3);
    }
  });
});
