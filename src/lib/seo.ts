import { absoluteUrl, SITE_URL } from "./site-url";

/**
 * Shared structured-data helpers.
 *
 * Every node points at the same `@id`s so crawlers merge the homepage entity
 * (Organization / WebSite) with the page-level nodes instead of treating each
 * script as an unrelated company.
 */
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const DEFAULT_OG_IMAGE = absoluteUrl("/og-share.jpg");

/** Target markets: UAE primary focus + broader Arab world. */
export const AREA_SERVED: JsonLdNode[] = [
  { "@type": "Country", name: "الإمارات العربية المتحدة" },
  { "@type": "City", name: "دبي" },
  { "@type": "City", name: "أبوظبي" },
  { "@type": "City", name: "الشارقة" },
  { "@type": "Place", name: "الوطن العربي" },
];

/** Default Open Graph & Twitter image tags for social sharing (WhatsApp, X, LinkedIn, Facebook). */
export function ogImageMeta(
  imageUrl?: string | null,
  alt = "واجهة — تصميم وتطوير مواقع ومتاجر إلكترونية في الإمارات والوطن العربي",
) {
  const url = imageUrl?.trim()
    ? imageUrl.startsWith("http")
      ? imageUrl
      : absoluteUrl(imageUrl)
    : DEFAULT_OG_IMAGE;
  const mime = url.endsWith(".png") ? "image/png" : url.endsWith(".webp") ? "image/webp" : "image/jpeg";
  return [
    { property: "og:image", content: url },
    { property: "og:image:secure_url", content: url },
    { property: "og:image:type", content: mime },
    { property: "og:image:alt", content: alt },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:image", content: url },
    { name: "twitter:image:alt", content: alt },
  ];
}

export type SiteSettings = {
  site_name?: string | null;
  tagline?: string | null;
  seo_description?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  whatsapp?: string | null;
};

export type SocialLink = { platform: string; url: string };

export type JsonLdNode = Record<string, unknown>;

export type Crumb = { name: string; path: string };

/**
 * Keeps only links that point at an actual profile. Placeholders such as
 * `https://facebook.com/` (bare domain) are dropped so `sameAs` never claims a
 * profile that does not exist.
 */
export function realSocialUrls(social: SocialLink[] = []): string[] {
  return social
    .map((s) => (s.url ?? "").trim())
    .filter((url) => {
      try {
        return new URL(url).pathname.replace(/\/+$/, "").length > 0;
      } catch {
        return false;
      }
    });
}

/** Builds a single `<script type="application/ld+json">` node for a `@graph`. */
export function jsonLdScript(...nodes: (JsonLdNode | null | undefined)[]) {
  const graph = nodes.filter(Boolean) as JsonLdNode[];
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
  };
}

export function organizationSchema(
  settings: SiteSettings | null | undefined,
  social: SocialLink[] = [],
): JsonLdNode {
  const name = settings?.site_name?.trim() || "واجهة";
  const tagline = settings?.tagline?.trim();
  const phone = settings?.phone?.trim();
  const email = settings?.email?.trim();
  const address = settings?.address?.trim();
  const sameAs = realSocialUrls(social);

  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name,
    alternateName: ["Wajiha Web", "Wajiha", "واجهة ويب"],
    url: absoluteUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/favicon.png"),
      width: 128,
      height: 128,
    },
    image: {
      "@type": "ImageObject",
      url: absoluteUrl("/logo.png"),
      width: 600,
      height: 194,
    },
    ...(tagline ? { description: tagline, slogan: tagline } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(email ? { email } : {}),
    ...(address ? { address: { "@type": "PostalAddress", streetAddress: address } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    areaServed: AREA_SERVED,
    knowsLanguage: ["ar", "en"],
    knowsAbout: [
      "تصميم المواقع الإلكترونية",
      "تطوير المتاجر الإلكترونية",
      "تصميم واجهات المستخدم UI/UX",
      "تحسين محركات البحث SEO",
      "تطوير تطبيقات الجوال",
      "دمج الذكاء الاصطناعي في المواقع",
    ],
  };
}

export function websiteSchema(settings?: SiteSettings | null): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: settings?.site_name?.trim() || "واجهة",
    inLanguage: "ar",
    publisher: { "@id": ORG_ID },
  };
}

export function webPageSchema({
  path,
  name,
  description,
}: {
  path: string;
  name: string;
  description?: string | null;
}): JsonLdNode {
  return {
    "@type": "WebPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    ...(description ? { description } : {}),
    inLanguage: "ar",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
  };
}

export function breadcrumbSchema(items: Crumb[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]): JsonLdNode | null {
  const list = (faqs ?? []).filter((f) => f?.q?.trim() && f?.a?.trim());
  if (!list.length) return null;
  return {
    "@type": "FAQPage",
    mainEntity: list.map((faq) => ({
      "@type": "Question",
      name: faq.q.trim(),
      acceptedAnswer: { "@type": "Answer", text: faq.a.trim() },
    })),
  };
}

export function itemListSchema({
  name,
  items,
}: {
  name: string;
  items: { name: string; path: string }[];
}): JsonLdNode | null {
  const list = (items ?? []).filter((i) => i?.name && i?.path);
  if (!list.length) return null;
  return {
    "@type": "ItemList",
    name,
    numberOfItems: list.length,
    itemListElement: list.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

/** Organization reference to embed on inner pages. */
export function providerRef(): JsonLdNode {
  return { "@type": "Organization", "@id": ORG_ID, name: "واجهة", url: absoluteUrl("/") };
}

export function articleSchema({
  path,
  headline,
  description,
  datePublished,
  dateModified,
  keywords,
  image,
}: {
  path: string;
  headline: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  keywords?: string[];
  image?: string;
}): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${url}#webpage` },
    headline,
    description,
    url,
    image: image || DEFAULT_OG_IMAGE,
    datePublished,
    dateModified: dateModified || datePublished,
    inLanguage: "ar",
    author: providerRef(),
    publisher: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "واجهة",
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/favicon.png"),
      },
    },
    ...(keywords?.length ? { keywords: keywords.join(", ") } : {}),
  };
}
