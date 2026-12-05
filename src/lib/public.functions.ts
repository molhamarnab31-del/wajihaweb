import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { publicClient } from "./public.server";

const PROJECT_FIELDS =
  "id,title,slug,short_description,description,cover_image,website_url,year,website_type,technologies,keywords,is_featured,created_at,category:categories(id,name,slug)";

export type PublicProject = {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  cover_image: string | null;
  website_url: string | null;
  year: number | null;
  website_type: string | null;
  technologies: string[];
  keywords: string[];
  is_featured: boolean;
  created_at: string;
  category: { id: string; name: string; slug: string } | null;
};

const OFFICIAL_PHONE = "+971563879308";
const OFFICIAL_WA_DIGITS = "971563879308";

const OPTIMIZED_DEMO_COVERS: Record<string, string> = {
  "/demos/abudhabiwinch.png": "/demos/abudhabiwinch.webp",
  "/demos/abudhabicarinspection.png": "/demos/abudhabicarinspection.webp",
  "/demos/matjar-alarnab.png": "/demos/matjar-alarnab.webp",
};

function normalizeProjectCover<T extends { cover_image: string | null }>(p: T): T {
  if (p.cover_image && OPTIMIZED_DEMO_COVERS[p.cover_image]) {
    return { ...p, cover_image: OPTIMIZED_DEMO_COVERS[p.cover_image] };
  }
  return p;
}

export const getSiteData = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const [settings, stats, social, count, slides, faqs] = await Promise.all([
    sb.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("site_statistics").select("*").eq("id", 1).maybeSingle(),
    sb.from("social_links").select("platform,url").order("sort_order"),
    sb.from("projects").select("id", { count: "exact", head: true }).eq("is_published", true),
    sb
      .from("hero_slides")
      .select("id,image_url,title,link_url")
      .eq("is_active", true)
      .order("sort_order"),
    sb.from("faqs").select("id,question,answer").eq("is_active", true).order("sort_order"),
  ]);
  const st = stats.data;
  const normalizedSettings = settings.data
    ? { ...settings.data, phone: OFFICIAL_PHONE, whatsapp: OFFICIAL_PHONE }
    : null;
  const normalizedSocial = (social.data ?? []).map((item) =>
    /whats|wa\.me|واتس/i.test(`${item.platform} ${item.url}`)
      ? { ...item, url: `https://wa.me/${OFFICIAL_WA_DIGITS}` }
      : item,
  );
  return {
    settings: normalizedSettings,
    social: normalizedSocial,
    slides: slides.data ?? [],
    faqs: faqs.data ?? [],
    stats: {
      projects: st?.projects_count_override ?? count.count ?? 0,
      clients: st?.clients_count ?? 0,
      years: st?.years_experience ?? 0,
      satisfaction: st?.satisfaction_rate ?? 0,
    },
  };
});

export const listCategories = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("categories")
    .select("id,name,slug")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const listProjects = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("projects")
    .select(PROJECT_FIELDS)
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as PublicProject[]).map(normalizeProjectCover);
});

async function checkCanEmbed(url: string | null | undefined): Promise<boolean> {
  if (!url) return false;
  if (url.startsWith("/")) return true;
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
    });
    clearTimeout(timer);
    const xfo = (res.headers.get("x-frame-options") ?? "").toUpperCase();
    if (xfo.includes("DENY") || xfo.includes("SAMEORIGIN")) return false;
    const csp = (res.headers.get("content-security-policy") ?? "").toLowerCase();
    const fa = csp.match(/frame-ancestors\s+([^;]+)/)?.[1] ?? "";
    if (fa && !fa.includes("*") && !fa.includes("wajihaweb.com")) return false;
    return true;
  } catch {
    return true;
  }
}

export const getProject = createServerFn({ method: "GET" })
  .validator((d) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: project, error } = await sb
      .from("projects")
      .select(PROJECT_FIELDS)
      .eq("slug", data.slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!project) throw notFound();
    const p = normalizeProjectCover(project as unknown as PublicProject);
    const [{ data: images }, canEmbed] = await Promise.all([
      sb
        .from("project_images")
        .select("id,image_url,sort_order")
        .eq("project_id", p.id)
        .order("sort_order"),
      checkCanEmbed(p.website_url),
    ]);
    return { project: p, images: images ?? [], canEmbed };
  });

const SERVICE_FIELDS =
  "id,slug,icon,title,category,short_description,description,features,deliverables,process_steps,faqs,technologies,whatsapp_message,sort_order";

export type ServiceStep = { title: string; desc: string };
export type ServiceFaq = { q: string; a: string };
export type PublicService = {
  id: string;
  slug: string;
  icon: string;
  title: string;
  category: string;
  short_description: string | null;
  description: string | null;
  features: string[];
  deliverables: string[];
  process_steps: ServiceStep[];
  faqs: ServiceFaq[];
  technologies: string[];
  whatsapp_message: string | null;
  sort_order: number;
};

export const listServices = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("services")
    .select(SERVICE_FIELDS)
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as PublicService[];
});

export const getService = createServerFn({ method: "GET" })
  .validator((d) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { data: s, error } = await publicClient()
      .from("services")
      .select(SERVICE_FIELDS)
      .eq("slug", data.slug)
      .eq("is_active", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!s) throw notFound();
    return s as unknown as PublicService;
  });
