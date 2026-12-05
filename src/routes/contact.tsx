import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpLeft, Check, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { LeadForm } from "@/components/site/LeadForm";
import { socialMeta } from "@/components/site/SocialIcon";
import { projectsQuery, siteQuery } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site-url";
import { jsonLdScript, ogImageMeta, organizationSchema, webPageSchema } from "@/lib/seo";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";

const TITLE = "تواصل معنا — اطلب عرض سعر لتصميم موقعك في الإمارات والوطن العربي | واجهة";
const DESC =
  "اطلب عرض سعر لتصميم موقعك أو متجرك الإلكتروني في الإمارات والوطن العربي، أو تواصل معنا مباشرة عبر WhatsApp وسنرد عليك بخطة واضحة.";

export const Route = createFileRoute("/contact")({
  validateSearch: (s) => z.object({ service: z.string().max(200).optional() }).parse(s),
  loader: async ({ context }) => {
    const [site] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(projectsQuery),
    ]);
    return { site };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "تواصل معنا — اطلب عرض سعر لموقعك" },
      { property: "og:description", content: "أرسل تفاصيل مشروعك وسنعود إليك بخطة وعرض سعر واضح." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...ogImageMeta(undefined, TITLE),
      { property: "og:url", content: absoluteUrl("/contact") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/contact") }],
    scripts: [
      jsonLdScript(
        {
          "@type": "ContactPage",
          "@id": `${absoluteUrl("/contact")}#contact`,
          url: absoluteUrl("/contact"),
          name: TITLE,
          description: DESC,
          inLanguage: "ar",
          about: organizationSchema(loaderData?.site?.settings, loaderData?.site?.social ?? []),
        },
        webPageSchema({ path: "/contact", name: TITLE, description: DESC }),
      ),
    ],
  }),
  component: Contact,
});

function Contact() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const search = Route.useSearch();
  const s = site.settings;
  const wa = s?.whatsapp ? waLink(s.whatsapp) : undefined;

  const info = [
    s?.phone && { icon: Phone, l: "الهاتف", v: s.phone, href: `tel:${s.phone}` },
    s?.email && { icon: Mail, l: "البريد الإلكتروني", v: s.email, href: `mailto:${s.email}` },
    s?.address && { icon: MapPin, l: "العنوان", v: s.address },
  ].filter(Boolean) as { icon: typeof Phone; l: string; v: string; href?: string }[];

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="container-x pt-14 text-center md:pt-20 animate-rise">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-4 py-1.5 text-sm font-bold text-primary">
          <MessageCircle className="size-4" /> تواصل معنا
        </span>
        <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
          اطلب عرض سعر لتصميم موقعك أو متجرك الإلكتروني
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground md:text-lg">
          نخدم الشركات ورواد الأعمال في الإمارات (دبي، أبوظبي، الشارقة) وكافة الوطن العربي. أسرع
          طريقة للتواصل هي WhatsApp أو عبر النموذج أدناه وسنرد عليك بخطة واضحة.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Check className="size-4 text-success" strokeWidth={2.4} /> رد سريع على واتساب
          </span>
          <span className="flex items-center gap-2">
            <Check className="size-4 text-success" strokeWidth={2.4} /> جلسة فهم مجانية
          </span>
          <span className="flex items-center gap-2">
            <Check className="size-4 text-success" strokeWidth={2.4} /> عرض سعر واضح قبل البدء
          </span>
        </div>
      </section>

      {/* WhatsApp primary */}
      {wa && (
        <section className="container-x mt-10">
          <div className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-ink-foreground shadow-card md:p-12">
            <div className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-success/25 blur-3xl" />
            <div className="relative flex flex-col items-center gap-6 text-center md:flex-row md:text-right">
              <span className="grid size-20 shrink-0 place-items-center rounded-3xl bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.55)]">
                <WhatsAppIcon className="size-10 text-white" />
              </span>
              <div className="flex-1">
                <h2 className="text-2xl font-bold md:text-3xl">تواصل معنا عبر WhatsApp</h2>
                <p className="mt-2 text-ink-foreground/70">
                  رد سريع ومباشر لمناقشة فكرتك والسعر والمدة.
                </p>
                <p className="mt-2 font-bold" dir="ltr">
                  {s?.whatsapp}
                </p>
              </div>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-14 items-center gap-2 rounded-full bg-success px-8 text-base font-semibold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
              >
                ابدأ محادثة الآن
                <ArrowUpLeft className="size-5 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>
        </section>
      )}

      <section className="container-x mt-10 grid gap-8 lg:grid-cols-[1fr_1.5fr]">
        <div className="flex flex-col gap-8">
          {info.length > 0 && (
            <div className="flex flex-col gap-3">
              {info.map((i) => (
                <a
                  key={i.l}
                  href={i.href}
                  className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card"
                >
                  <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <i.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-muted-foreground">{i.l}</span>
                    <span className="font-bold" dir="ltr">
                      {i.v}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          )}

          {site.social.length > 0 && (
            <div className="rounded-[2rem] border border-border bg-card p-6">
              <h2 className="text-lg font-bold">تابعنا على</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {site.social.map((l) => {
                  const m = socialMeta(l.platform, l.url);
                  return (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-3 rounded-xl border border-border p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5"
                    >
                      <span className="grid size-10 place-items-center rounded-lg bg-secondary transition-colors group-hover:bg-primary/10">
                        <m.icon className={`size-5 ${m.color}`} />
                      </span>
                      <span className="truncate text-sm font-semibold">{l.platform}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 rounded-2xl bg-secondary p-4 text-sm text-muted-foreground">
            <Clock className="size-5 text-primary" /> نرد عادةً خلال ساعات قليلة.
          </div>
        </div>

        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-card md:p-10">
          <h2 className="text-2xl font-bold md:text-3xl">اطلب عرض سعر</h2>
          <p className="mt-2 max-w-md text-sm leading-[1.75] text-muted-foreground">
            اكتب فكرتك في سطرين، وسنعيد لك خطة واضحة بالمحتوى والمراحل والسعر — دون التزام.
          </p>
          <div className="mt-6">
            <LeadForm
              projects={projects.map((p) => ({ id: p.id, title: p.title }))}
              defaultMessage={
                search.service ? `أرغب في الحصول على عرض سعر لخدمة «${search.service}».` : undefined
              }
            />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
