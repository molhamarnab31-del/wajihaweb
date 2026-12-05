import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { WhatsAppButton } from "./WhatsAppButton";
import { Button } from "@/components/ui/button";
import { siteQuery } from "@/lib/queries";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { socialMeta } from "./SocialIcon";
import logoUrl from "@/assets/logo.png";
import logoLightUrl from "@/assets/logo-light.webp";

const NAV = [
  { to: "/", label: "الرئيسية" },
  { to: "/projects", label: "أعمالنا" },
  { to: "/services", label: "خدماتنا" },
  { to: "/solutions", label: "حلول القطاعات" },
  { to: "/blog", label: "المدونة" },
  { to: "/why-us", label: "لماذا نحن" },
  { to: "/faqs", label: "الأسئلة" },
  { to: "/contact", label: "تواصل معنا" },
] as const;

const FOOTER_LINKS = [
  { to: "/", label: "الرئيسية" },
  { to: "/projects", label: "أعمالنا" },
  { to: "/services", label: "خدماتنا" },
  { to: "/solutions", label: "حلول القطاعات والإمارات" },
  { to: "/blog", label: "المدونة" },
  { to: "/why-us", label: "لماذا نحن" },
  { to: "/faqs", label: "الأسئلة الشائعة" },
  { to: "/contact", label: "تواصل معنا" },
  { to: "/privacy", label: "سياسة الخصوصية" },
  { to: "/terms", label: "شروط الاستخدام" },
] as const;

export function Logo({ name, onDark = false }: { name?: string; onDark?: boolean }) {
  return (
    <Link to="/" className="flex items-center" aria-label={name || "واجهة"}>
      <img
        src={onDark ? logoLightUrl : logoUrl}
        alt={name || "واجهة"}
        width={136}
        height={44}
        className="h-10 w-auto md:h-11"
        loading="eager"
      />
    </Link>
  );
}

export function SiteLayout({
  children,
  homeFooter = false,
  whatsappMessage,
}: {
  children: ReactNode;
  homeFooter?: boolean;
  whatsappMessage?: string;
}) {
  const [open, setOpen] = useState(false);
  const { data } = useSuspenseQuery(siteQuery);
  const s = data?.settings;

  return (
    <div className={`site-shell flex min-h-screen flex-col ${homeFooter ? "bg-[#0F141E]" : ""}`}>
      <header
        className={`sticky top-0 z-40 border-b border-white/10 ${
          homeFooter
            ? "bg-[#0F141E]/[0.78] shadow-[0_12px_30px_rgba(0,0,0,0.45)] backdrop-blur-[14px] backdrop-brightness-[0.4]"
            : "bg-[#0F141E]/95 shadow-[0_6px_18px_rgba(0,0,0,0.35)] backdrop-blur-md"
        }`}
      >
        <div className="container-x flex h-16 items-center justify-between gap-4 md:h-20">
          <Logo name={s?.site_name} onDark />
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className="rounded-full px-4 py-2 text-sm font-medium text-white/65 transition-colors hover:text-white"
                activeProps={{ className: "!text-white bg-white/10" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="hero" className="hidden sm:inline-flex">
              <Link to="/contact">اطلب موقعك الآن</Link>
            </Button>
            <button
              aria-label="القائمة"
              aria-expanded={open}
              className="grid size-10 place-items-center rounded-full border border-white/25 text-white transition-colors hover:bg-white/10 lg:hidden"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="animate-rise border-t border-white/10 bg-[#0F141E] lg:hidden">
            <nav className="container-x flex flex-col gap-1 py-4">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: n.to === "/" }}
                  className="rounded-xl px-4 py-3 text-base font-medium text-white/75 transition-colors hover:text-white"
                  activeProps={{ className: "bg-white/10 text-white" }}
                >
                  {n.label}
                </Link>
              ))}
              <Button asChild variant="hero" size="xl" className="mt-2">
                <Link to="/contact" onClick={() => setOpen(false)}>
                  اطلب موقعك الآن
                </Link>
              </Button>
            </nav>
          </div>
        )}
      </header>

      <main className={`flex-1 ${homeFooter ? "home-page" : ""}`}>{children}</main>
      <WhatsAppButton number={s?.whatsapp ?? ""} message={whatsappMessage} />

      <footer
        className={`border-t border-white/10 bg-[#0F141E] text-ink-foreground ${homeFooter ? "mt-20 md:mt-28" : "mt-24"}`}
      >
        <div
          className={`container-x grid gap-10 py-14 ${homeFooter ? "border-t border-ink-foreground/10 md:grid-cols-[1.5fr_1fr_1fr] md:py-20" : "md:grid-cols-3"}`}
        >
          <div>
            <Logo name={s?.site_name} onDark />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-foreground/60">
              {s?.tagline}
            </p>
          </div>
          <div className="text-sm">
            <p className="mb-3 font-bold">روابط</p>
            <div className="flex flex-col gap-2 text-ink-foreground/70">
              {FOOTER_LINKS.map((n) => (
                <Link key={n.to} to={n.to} className="hover:text-primary">
                  {n.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="text-sm">
            <p className="mb-3 font-bold">تواصل معنا</p>
            <div className="flex flex-col gap-2 text-ink-foreground/70">
              {s?.whatsapp && (
                <a
                  href={waLink(s.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-1 inline-flex w-fit items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 font-semibold text-[#06301a] transition-all hover:-translate-y-0.5 hover:bg-[#1fb959]"
                >
                  <WhatsAppIcon className="size-4 text-[#06301a]" /> WhatsApp
                </a>
              )}
              {s?.email && (
                <a href={`mailto:${s.email}`} dir="ltr" className="text-right hover:text-primary">
                  {s.email}
                </a>
              )}
              {s?.phone && (
                <a href={`tel:${s.phone}`} dir="ltr" className="text-right hover:text-primary">
                  {s.phone}
                </a>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                {data?.social.map((l) => {
                  const m = socialMeta(l.platform, l.url);
                  return (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={l.platform}
                      title={l.platform}
                      className="grid size-10 place-items-center rounded-full border border-ink-foreground/15 bg-ink-foreground/5 transition-all hover:-translate-y-0.5 hover:border-ink-foreground/30"
                    >
                      <m.icon className={`size-4 ${m.darkColor}`} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-ink-foreground/10 py-5 text-center text-xs text-ink-foreground/50">
          © {new Date().getFullYear()} {s?.site_name || "واجهة"} — جميع الحقوق محفوظة
        </div>
      </footer>
    </div>
  );
}
