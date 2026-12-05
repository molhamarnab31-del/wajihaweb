import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowUpLeft, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { SiteLayout } from "@/components/site/SiteLayout";
import { HeroShowcase } from "@/components/site/HeroShowcase";
import { Button } from "@/components/ui/button";
import { projectsQuery, servicesQuery, siteQuery } from "@/lib/queries";
import { serviceIcon } from "@/lib/service-icons";
import { SOLUTIONS } from "@/lib/solutions-data";
import { BLOG_POSTS } from "@/lib/blog-data";
import { absoluteUrl } from "@/lib/site-url";
import {
  jsonLdScript,
  ogImageMeta,
  organizationSchema,
  webPageSchema,
  websiteSchema,
} from "@/lib/seo";
import { waLink } from "@/lib/whatsapp";

const TITLE = "تصميم وتطوير مواقع ومتاجر إلكترونية في الإمارات والوطن العربي | واجهة";
const DESC =
  "استوديو واجهة لتصميم وتطوير المواقع والمتاجر الإلكترونية في الإمارات (دبي وأبوظبي) والوطن العربي: مواقع سريعة، متوافقة مع الهاتف والسيو، مع لوحة تحكم ودعم بعد الإطلاق.";

const LEGACY_HERO_TITLE = "نصمم مواقع تجعل مشروعك يبدو احترافيًا";
const LEGACY_HERO_SUB =
  "استكشف مجموعة من المواقع التي قمت بتصميمها وتطويرها، واختر التصميم المناسب لمشروعك.";
const LEGACY_TAGLINE = "تصميم وتطوير مواقع";
const LEGACY_SEO_DESC = "معرض أعمال لتصميم وتطوير المواقع الإلكترونية الاحترافية.";

const SEO_HERO_TITLE = "تصميم وتطوير مواقع ومتاجر إلكترونية في الإمارات والوطن العربي";
const SEO_HERO_SUB =
  "نصمم ونطوّر مواقع ومتاجر إلكترونية سريعة ومهيأة لتصدر نتائج بحث جوجل في دبي وأبوظبي وكافة الوطن العربي، مع لوحة تحكم ودعم مستمر بعد الإطلاق.";
const SEO_TAGLINE = "استوديو تصميم وتطوير مواقع — الإمارات والوطن العربي";

const TRUST = ["تصميم مخصص بالكامل", "متوافق مع كل الشاشات", "دعم بعد الإطلاق"];

const STEPS = [
  {
    title: "نفهم",
    desc: "جلسة واحدة نحدد فيها الهدف، الجمهور، وما يجب أن يفعله الزائر بالضبط.",
  },
  {
    title: "نصمّم",
    desc: "واجهات أولية سريعة، ثم تصميم نهائي بعد جولة ملاحظات واحدة.",
  },
  {
    title: "نطوّر",
    desc: "بناء متجاوب وسريع، مع مراجعة على أجهزة حقيقية قبل التسليم.",
  },
  {
    title: "نطلق",
    desc: "تسليم، تدريب قصير على إدارة الموقع، ومتابعة بعد الإطلاق.",
  },
];

const PLANNER_TYPES = [
  "موقع تعريفي لشركة",
  "متجر إلكتروني",
  "موقع شركة عقارية",
  "موقع مطعم / كافيه",
  "موقع عيادة طبية",
  "منصة مخصصة",
];

const PLANNER_LANGS = ["عربي فقط", "عربي + إنجليزي (مثالي للإمارات)"];

const PLANNER_EXTRAS = [
  "بوابات دفع (Tabby / Apple Pay / Stripe)",
  "تهيئة سيو SEO لتصدر جوجل",
  "حجز مواعيد وربط واتساب",
  "شات بوت وذكاء اصطناعي",
];

const COMPARE_WAJIHA = [
  "تصميم مخصص 100% يعكس فخامة علامتك التجارية",
  "سرعة تحميل فائقة على الجوال وتجربة سلسة (95–99/100)",
  "بنية SEO تقنية متكاملة (SSR + JSON-LD + Sitemap) لتصدر جوجل",
  "دعم كامل للعربية والإنجليزية (RTL/LTR) وبوابات الدفع في الإمارات",
  "ملكية كاملة للكود والدومين + دعم وتدريب بعد الإطلاق",
];

const COMPARE_GENERIC = [
  "قالب جاهز مكرر يشبه عشرات المواقع المنافسة",
  "بطء ملحوظ على شبكات الجوال بسبب كثرة الإضافات الثقيلة",
  "بنية ضعيفة لمحركات البحث تصعّب الظهور في الصفحة الأولى",
  "مشاكل تنسيق في اللغة العربية والاتجاه (RTL) على الهواتف",
  "انقطاع الدعم الفني فور التسليم وارتفاع تكاليف التعديل",
];

function handleSpotlight(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [site, services] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(servicesQuery),
      context.queryClient.ensureQueryData(projectsQuery),
    ]);
    return { site, services };
  },
  head: ({ loaderData }) => {
    const settings = loaderData?.site?.settings;
    const rawDesc = settings?.seo_description?.trim();
    const desc = !rawDesc || rawDesc === LEGACY_SEO_DESC ? DESC : rawDesc;
    const services = loaderData?.services ?? [];
    const org = organizationSchema(settings, loaderData?.site?.social ?? []);
    if (services.length) {
      org["hasOfferCatalog"] = {
        "@type": "OfferCatalog",
        name: "خدمات واجهة",
        itemListElement: services.map((s) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: s.title,
            url: absoluteUrl(`/services/${s.slug}`),
          },
        })),
      };
    }
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: desc },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...ogImageMeta(undefined, TITLE),
        { property: "og:url", content: absoluteUrl("/") },
      ],
      links: [
        { rel: "canonical", href: absoluteUrl("/") },
        {
          rel: "preload",
          as: "image",
          href: "/hero/slide-1-sm.webp",
          imageSrcSet: "/hero/slide-1-sm.webp 760w, /hero/slide-1.webp 1200w",
          imageSizes: "(max-width: 768px) 100vw, 1200px",
          fetchPriority: "high",
        } as Record<string, string>,
      ],
      scripts: [
        jsonLdScript(
          org,
          websiteSchema(settings),
          webPageSchema({ path: "/", name: TITLE, description: desc }),
        ),
      ],
    };
  },
  component: Home,
});

function Home() {
  const { data: site } = useSuspenseQuery(siteQuery);
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const { data: services } = useSuspenseQuery(servicesQuery);

  const [planType, setPlanType] = useState(PLANNER_TYPES[0]);
  const [planLang, setPlanLang] = useState(PLANNER_LANGS[1]);
  const [planExtras, setPlanExtras] = useState<string[]>([PLANNER_EXTRAS[1]]);
  const [activeProject, setActiveProject] = useState(0);
  const [workPaused, setWorkPaused] = useState(false);
  const workTouchX = useRef<number | null>(null);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".home-page");
    const onScroll = () => {
      if (!root) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      root.style.setProperty("--scroll-progress", ratio.toFixed(4));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const els = Array.from(document.querySelectorAll<HTMLElement>(".home-page [data-reveal]"));
    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.setAttribute("data-reveal", "visible"));
      return () => window.removeEventListener("scroll", onScroll);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-reveal", "visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const toggleExtra = (item: string) =>
    setPlanExtras((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );

  const s = site.settings;
  const whatsappUrl = s?.whatsapp ? waLink(s.whatsapp) : null;
  const plannerMessage = `مرحبًا، أرغب في عرض سعر لمشروع:\n- النوع: ${planType}\n- اللغة: ${planLang}${planExtras.length ? `\n- الإضافات: ${planExtras.join("، ")}` : ""}`;
  const plannerWaUrl = s?.whatsapp ? waLink(s.whatsapp, plannerMessage) : null;

  const featuredList = projects.filter((p) => p.is_featured);
  const nonFeaturedList = projects.filter((p) => !p.is_featured);
  const homeProjects = [...featuredList, ...nonFeaturedList];
  const safeIdx = homeProjects.length ? activeProject % homeProjects.length : 0;
  const mainCase = homeProjects[safeIdx];
  const restCases = homeProjects.filter((_, idx) => idx !== safeIdx).slice(0, 4);

  useEffect(() => {
    if (homeProjects.length <= 1 || workPaused) return;
    const timer = window.setInterval(() => {
      setActiveProject((prev) => (prev + 1) % homeProjects.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [homeProjects.length, workPaused]);

  const stepProject = (delta: number) => {
    if (homeProjects.length <= 1) return;
    setActiveProject((prev) => (prev + delta + homeProjects.length) % homeProjects.length);
  };

  const techs = Array.from(
    new Set(
      [...projects.map((p) => p.technologies ?? []), ...services.map((x) => x.technologies ?? [])]
        .flat()
        .filter(Boolean),
    ),
  ).slice(0, 6);

  const stats = [
    { v: site.stats.projects, l: "مشروع منجز", suffix: "+" },
    { v: site.stats.clients, l: "عميل سعيد", suffix: "+" },
    { v: site.stats.years, l: "سنوات خبرة", suffix: "+" },
    { v: site.stats.satisfaction, l: "رضا العملاء", suffix: "%" },
  ].filter((st) => st.v > 0);

  const shownServices = services.slice(0, 6);

  const rawTitle = s?.hero_title?.trim();
  const heroTitle = !rawTitle || rawTitle === LEGACY_HERO_TITLE ? SEO_HERO_TITLE : rawTitle;
  const rawSub = s?.hero_subtitle?.trim();
  const heroSubtitle = !rawSub || rawSub === LEGACY_HERO_SUB ? SEO_HERO_SUB : rawSub;
  const rawTagline = s?.tagline?.trim();
  const heroTagline = !rawTagline || rawTagline === LEGACY_TAGLINE ? SEO_TAGLINE : rawTagline;
  const titleWords = heroTitle.split(/\s+/);
  const titleLead = titleWords.length > 2 ? titleWords.slice(0, -2).join(" ") : heroTitle;
  const titleAccent = titleWords.length > 2 ? titleWords.slice(-2).join(" ") : "";

  return (
    <SiteLayout homeFooter>
      <div className="hp-progress" aria-hidden="true" />
      {/* ============ HERO ============ */}
      <section className="hp-hero">
        <HeroShowcase />

        <div className="container-x hp-hero-copy">
          <p className="hp-eyebrow">
            <i aria-hidden="true" />
            {heroTagline}
          </p>
          <h1 className="hp-h1">
            {titleLead}
            {titleAccent ? (
              <>
                {" "}
                <em>{titleAccent}</em>
              </>
            ) : null}
          </h1>
          <p className="hp-sub">{heroSubtitle}</p>

          <div className="hp-actions">
            <Button asChild variant="hero" size="xl" className="font-semibold">
              <Link to="/contact">
                اطلب موقعك <ArrowUpLeft />
              </Link>
            </Button>
            {whatsappUrl && (
              <Button
                asChild
                size="xl"
                className="rounded-full bg-[#25D366] font-semibold text-[#06301a] shadow-none hover:bg-[#1fb959] hover:text-[#06301a]"
              >
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  تواصل واتساب
                </a>
              </Button>
            )}
          </div>

          <div className="hp-trust">
            {TRUST.map((t) => (
              <span key={t}>
                <Check strokeWidth={2.4} aria-hidden="true" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {techs.length >= 3 && (
          <div className="container-x hp-strip">
            <p>نبني بأحدث التقنيات</p>
            <div className="hp-marquee flex-1">
              <div className="hp-marquee-track">
                {[...techs, ...techs].map((t, idx) => (
                  <span key={`${t}-${idx}`} className="hp-marquee-pill">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ============ STATS ============ */}
      {stats.length > 0 && (
        <section className="hp-stats" aria-label="أرقام سريعة">
          <div className="container-x">
            <div className="hp-stats-grid">
              {stats.map((st) => (
                <div key={st.l} className="hp-stat">
                  <b>
                    {st.v.toLocaleString("en-US")}
                    {st.suffix && <small>{st.suffix}</small>}
                  </b>
                  <span>{st.l}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ WORK ============ */}
      <section className="hp-work hp-section" id="work" data-reveal="">
        <div className="container-x">
          <div className="hp-head">
            <div>
              <p className="hp-label">
                <span>01</span> أعمال مختارة
              </p>
              <h2 className="hp-h2">أعمالنا في تصميم المواقع والمتاجر الإلكترونية</h2>
            </div>
            <Link to="/projects" className="hp-link">
              كل الأعمال <ArrowUpLeft />
            </Link>
          </div>

          {mainCase ? (
            <article
              className="hp-case"
              onMouseEnter={() => setWorkPaused(true)}
              onMouseLeave={() => setWorkPaused(false)}
              onTouchStart={(e) => {
                setWorkPaused(true);
                workTouchX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                const startX = workTouchX.current;
                workTouchX.current = null;
                const endX = e.changedTouches[0]?.clientX ?? null;
                if (startX !== null && endX !== null) {
                  const diff = endX - startX;
                  if (Math.abs(diff) > 40) stepProject(diff < 0 ? 1 : -1);
                }
                setWorkPaused(false);
              }}
            >
              <div className="min-w-0">
                <Link
                  to="/projects/$slug"
                  params={{ slug: mainCase.slug }}
                  className="hp-case-media"
                  aria-label={`عرض مشروع ${mainCase.title}`}
                >
                  <div className="hp-browser-bar" aria-hidden="true">
                    <div className="hp-browser-dots">
                      <i />
                      <i />
                      <i />
                    </div>
                    <span className="hp-browser-url">
                      {mainCase.website_url
                        ? mainCase.website_url.startsWith("/")
                          ? `wajihaweb.com${mainCase.website_url.replace(/\/index\.html$/, "")}`
                          : mainCase.website_url.replace(/^https?:\/\//, "").replace(/\/+$/, "")
                        : `wajihaweb.com/projects/${mainCase.slug}`}
                    </span>
                    <span className="text-[11px] font-mono text-white/45">
                      {String(safeIdx + 1).padStart(2, "0")}/
                      {String(homeProjects.length).padStart(2, "0")}
                    </span>
                  </div>
                  {homeProjects.length > 1 && !workPaused && (
                    <div className="hp-case-progress" aria-hidden="true">
                      <span key={mainCase.id} />
                    </div>
                  )}
                  <div className="hp-case-viewport">
                    {homeProjects.map((proj, idx) => {
                      const prevIdx =
                        (safeIdx - 1 + homeProjects.length) % homeProjects.length;
                      const state =
                        idx === safeIdx ? "active" : idx === prevIdx ? "prev" : "next";
                      const shouldRenderImg =
                        idx === safeIdx || (activeProject > 0 && idx === prevIdx);
                      return (
                        <div
                          key={proj.id}
                          className="hp-case-slide"
                          data-state={state}
                          aria-hidden={idx !== safeIdx}
                        >
                          {proj.cover_image && shouldRenderImg ? (
                            <img
                              src={proj.cover_image}
                              alt={proj.title}
                              width={760}
                              height={570}
                              loading={idx === safeIdx ? "eager" : "lazy"}
                              decoding="async"
                            />
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </Link>

                {homeProjects.length > 1 && (
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5" role="tablist" aria-label="التنقل بين المشاريع">
                      {homeProjects.map((proj, idx) => (
                        <button
                          key={proj.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === safeIdx}
                          aria-label={`عرض ${proj.title}`}
                          onClick={() => setActiveProject(idx)}
                          className={`h-2 rounded-full transition-all ${
                            idx === safeIdx
                              ? "w-7 bg-[#4f8bff]"
                              : "w-2 bg-white/20 hover:bg-white/45"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepProject(-1)}
                        aria-label="المشروع السابق"
                        className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-[#4f8bff]/60 hover:text-white"
                      >
                        <ChevronRight className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepProject(1)}
                        aria-label="المشروع التالي"
                        className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-[#4f8bff]/60 hover:text-white"
                      >
                        <ChevronLeft className="size-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div key={mainCase.id} className="hp-case-swap">
                {mainCase.category?.name && <p className="hp-chip">{mainCase.category.name}</p>}
                <h3>{mainCase.title}</h3>
                {mainCase.short_description && (
                  <p className="hp-case-desc">{mainCase.short_description}</p>
                )}

                <dl className="hp-case-meta">
                  <div>
                    <dt>الإطلاق</dt>
                    <dd className="hp-num">{mainCase.year ?? "—"}</dd>
                  </div>
                  <div>
                    <dt>النوع</dt>
                    <dd>{mainCase.website_type || "موقع إلكتروني"}</dd>
                  </div>
                  <div>
                    <dt>التقنيات</dt>
                    <dd className="hp-num hp-tech">
                      {mainCase.technologies?.slice(0, 2).join(" · ") || "—"}
                    </dd>
                  </div>
                </dl>

                <Link to="/projects/$slug" params={{ slug: mainCase.slug }} className="hp-link">
                  معاينة المشروع حيًا <ArrowUpLeft />
                </Link>
              </div>
            </article>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/20 py-16 text-center text-white/60">
              لا توجد مشاريع منشورة بعد.
            </div>
          )}

          {restCases.length > 0 && (
            <div className="hp-more">
              {restCases.map((p, i) => (
                <Link
                  key={p.id}
                  to="/projects/$slug"
                  params={{ slug: p.slug }}
                  className="hp-more-card"
                >
                  {p.cover_image && (
                    <div className="hp-more-thumb">
                      <img
                        src={p.cover_image}
                        alt={p.title}
                        width={400}
                        height={250}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  )}
                  <div className="hp-more-body">
                    <div>
                      <b>{p.title}</b>
                      {p.category?.name && (
                        <span className="mt-1 block">{p.category.name}</span>
                      )}
                    </div>
                    <span className="hp-num">
                      {String(i + 2).padStart(2, "0")} /{" "}
                      {String(homeProjects.length).padStart(2, "0")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============ SERVICES ============ */}
      {shownServices.length > 0 && (
        <section className="hp-services hp-section" id="services" data-reveal="">
          <div className="container-x">
            <div className="hp-head">
              <div>
                <p className="hp-label">
                  <span>02</span> الخدمات
                </p>
                <h2 className="hp-h2">خدمات تصميم وتطوير المواقع والسيو</h2>
              </div>
              <Link to="/services" className="hp-link">
                جميع الخدمات <ArrowUpLeft />
              </Link>
            </div>

            <div className="hp-svc-grid">
              {shownServices.map((service, i) => {
                const Icon = serviceIcon(service.icon);
                return (
                  <article
                    key={service.id}
                    className="hp-svc hp-spotlight"
                    onMouseMove={handleSpotlight}
                  >
                    <div className="hp-svc-top">
                      <span className="hp-svc-icon" aria-hidden="true">
                        <Icon strokeWidth={1.7} />
                      </span>
                      <span className="hp-svc-num">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <h3>{service.title}</h3>
                    {service.short_description && <p>{service.short_description}</p>}
                    <Link
                      to="/services/$slug"
                      params={{ slug: service.slug }}
                      className="hp-svc-link"
                      aria-label={`اعرف المزيد عن ${service.title}`}
                    >
                      اعرف المزيد <ArrowUpLeft />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============ SOLUTIONS (UAE & SECTORS) ============ */}
      <section className="hp-solutions hp-section" id="solutions" data-reveal="">
        <div className="container-x">
          <div className="hp-head">
            <div>
              <p className="hp-label">
                <span>03</span> الإمارات والقطاعات
              </p>
              <h2 className="hp-h2">حلول تصميم المواقع في الإمارات والوطن العربي</h2>
            </div>
            <Link to="/solutions" className="hp-link">
              جميع الحلول <ArrowUpLeft />
            </Link>
          </div>

          <div className="hp-sol-grid">
            {SOLUTIONS.slice(0, 6).map((sol) => (
              <Link
                key={sol.slug}
                to="/solutions/$slug"
                params={{ slug: sol.slug }}
                className="hp-sol-card hp-spotlight"
                onMouseMove={handleSpotlight}
              >
                <div>
                  <span className="hp-chip">{sol.badge}</span>
                  <h3 className="mt-3">{sol.title}</h3>
                  <p className="mt-2">{sol.subtitle}</p>
                </div>
                <span className="hp-svc-link">
                  استعرض الحل <ArrowUpLeft />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ COMPARISON (WAJIHA VS GENERIC) ============ */}
      <section className="hp-compare hp-section" data-reveal="">
        <div className="container-x">
          <div className="hp-head">
            <div>
              <p className="hp-label">
                <span>04</span> الفرق الحقيقي
              </p>
              <h2 className="hp-h2">لماذا موقع «واجهة» يتفوق على القوالب الجاهزة؟</h2>
            </div>
          </div>

          <div className="hp-compare-grid">
            <div className="hp-cmp-card hp-cmp-pro">
              <div className="flex items-center justify-between gap-4">
                <span className="hp-chip">موقع مخصص من واجهة</span>
                <span className="font-mono text-sm font-bold text-[#8cb6ff]" dir="ltr">
                  98 / 100 Speed
                </span>
              </div>
              <div className="hp-score-bar mt-4">
                <div
                  className="hp-score-fill"
                  style={{
                    width: "98%",
                    background: "linear-gradient(90deg, #4f8bff, #38bdf8)",
                  }}
                />
              </div>
              <ul className="mt-6 space-y-3.5 text-sm leading-relaxed text-white/90">
                {COMPARE_WAJIHA.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#4f8bff]/20 text-[#8cb6ff]">
                      <Check className="size-3.5" strokeWidth={2.5} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hp-cmp-card">
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-white/60">
                  قالب جاهز تقليدي
                </span>
                <span className="font-mono text-sm font-semibold text-white/45" dir="ltr">
                  48 / 100 Speed
                </span>
              </div>
              <div className="hp-score-bar mt-4">
                <div
                  className="hp-score-fill"
                  style={{ width: "48%", background: "rgba(255, 255, 255, 0.25)" }}
                />
              </div>
              <ul className="mt-6 space-y-3.5 text-sm leading-relaxed text-white/55">
                {COMPARE_GENERIC.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/5 text-white/40">
                      <X className="size-3.5" strokeWidth={2.2} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PROCESS ============ */}
      <section className="hp-process" data-reveal="">
        <div className="container-x hp-section">
          <div className="hp-head">
            <div>
              <p className="hp-label">
                <span>05</span> الطريقة
              </p>
              <h2 className="hp-h2">خطوات تصميم وتطوير موقعك الإلكتروني</h2>
            </div>
          </div>

          <div className="hp-steps">
            {STEPS.map((st, i) => (
              <div key={st.title} className="hp-step hp-spotlight" onMouseMove={handleSpotlight}>
                <span className="hp-step-num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{st.title}</h3>
                <p>{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ INTERACTIVE 30-SEC PROJECT PLANNER ============ */}
      <section className="hp-planner hp-section" id="planner" data-reveal="">
        <div className="container-x">
          <div className="hp-head">
            <div>
              <p className="hp-label">
                <span>06</span> خطّط مشروعك في 30 ثانية
              </p>
              <h2 className="hp-h2">اختر مواصفات موقعك واحصل على خطة فورية</h2>
            </div>
          </div>

          <div className="hp-planner-box">
            <div className="space-y-6">
              <div>
                <p className="mb-3 text-sm font-bold text-white">1. ما نوع المشروع؟</p>
                <div className="flex flex-wrap gap-2">
                  {PLANNER_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      data-active={planType === t}
                      onClick={() => setPlanType(t)}
                      className="hp-pill-btn"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm font-bold text-white">2. لغات الموقع</p>
                <div className="flex flex-wrap gap-2">
                  {PLANNER_LANGS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      data-active={planLang === l}
                      onClick={() => setPlanLang(l)}
                      className="hp-pill-btn"
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm font-bold text-white">
                  3. إضافات تريدها في موقعك (اختياري)
                </p>
                <div className="flex flex-wrap gap-2">
                  {PLANNER_EXTRAS.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      data-active={planExtras.includes(ex)}
                      onClick={() => toggleExtra(ex)}
                      className="hp-pill-btn"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="hp-planner-summary">
              <div className="text-xs font-bold text-[#8cb6ff]">ملخص طلبك الجاهز</div>
              <dl className="mt-4 space-y-3 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-white/55">نوع المشروع</dt>
                  <dd className="font-bold text-white">{planType}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-white/55">اللغات</dt>
                  <dd className="font-bold text-white">{planLang}</dd>
                </div>
                {planExtras.length > 0 && (
                  <div className="border-t border-white/10 pt-3">
                    <dt className="text-white/55">الإضافات المختارة</dt>
                    <dd className="mt-2 flex flex-wrap gap-1.5">
                      {planExtras.map((ex) => (
                        <span
                          key={ex}
                          className="rounded-full bg-[#4f8bff]/15 px-2.5 py-1 text-xs font-medium text-[#9bc0ff]"
                        >
                          {ex}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-6 flex flex-col gap-2.5">
                {plannerWaUrl && (
                  <Button
                    asChild
                    size="xl"
                    className="w-full rounded-full bg-[#25D366] font-semibold text-[#06301a] shadow-none hover:bg-[#1fb959] hover:text-[#06301a]"
                  >
                    <a href={plannerWaUrl} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon /> أرسل الملخص عبر واتساب
                    </a>
                  </Button>
                )}
                <Button asChild variant="hero" size="xl" className="w-full font-semibold">
                  <Link
                    to="/contact"
                    search={{
                      service: `${planType} (${planLang})${planExtras.length ? ` — ${planExtras.join("، ")}` : ""}`,
                    }}
                  >
                    اطلب عرض سعر رسمي <ArrowUpLeft />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ LATEST BLOG ARTICLES ============ */}
      <section className="hp-solutions hp-section" id="blog" data-reveal="">
        <div className="container-x">
          <div className="hp-head">
            <div>
              <p className="hp-label">
                <span>07</span> المدونة والأدلة
              </p>
              <h2 className="hp-h2">أدلة عملية لتصميم المواقع وتصدر جوجل</h2>
            </div>
            <Link to="/blog" className="hp-link">
              جميع المقالات <ArrowUpLeft />
            </Link>
          </div>

          <div className="hp-sol-grid">
            {BLOG_POSTS.slice(0, 3).map((post) => (
              <Link
                key={post.slug}
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="hp-sol-card hp-spotlight"
                onMouseMove={handleSpotlight}
              >
                <div>
                  <span className="hp-chip">{post.category}</span>
                  <h3 className="mt-3">{post.title}</h3>
                  <p className="mt-2 line-clamp-3">{post.excerpt}</p>
                </div>
                <span className="hp-svc-link">
                  اقرأ المقال <ArrowUpLeft />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FINAL CTA ============ */}
      <section
        className="hp-cta-wrap container-x"
        data-reveal=""
        style={{ "--reveal-delay": "60ms" } as CSSProperties}
      >
        <div className="hp-cta">
          <span className="hp-chip">الإمارات والوطن العربي</span>
          <h2 className="mt-4">جاهز تطلق موقعًا يليق بمشروعك؟</h2>
          <p>
            أرسل فكرتك في سطرين، وسنعود إليك بخطة واضحة للمحتوى والمراحل والتكلفة — بدون أي التزام.
          </p>
          <div className="hp-cta-actions">
            <Button asChild variant="hero" size="xl" className="font-semibold">
              <Link to="/contact">
                اطلب عرض سعر الآن <ArrowUpLeft />
              </Link>
            </Button>
            {whatsappUrl && (
              <Button
                asChild
                size="xl"
                className="rounded-full bg-[#25D366] font-semibold text-[#06301a] shadow-none hover:bg-[#1fb959] hover:text-[#06301a]"
              >
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  تواصل واتساب مباشرة
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
