import { Link } from "@tanstack/react-router";
import { ArrowUpLeft, ExternalLink } from "lucide-react";
import type { PublicProject } from "@/lib/public.functions";

export function ProjectCard({ p, large }: { p: PublicProject; large?: boolean }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-foreground/15">
      <Link
        to="/projects/$slug"
        params={{ slug: p.slug }}
        className={`relative block overflow-hidden bg-muted ${large ? "aspect-[16/11]" : "aspect-[4/3]"}`}
      >
        {p.cover_image ? (
          <img
            src={p.cover_image}
            alt={p.title}
            loading="lazy"
            className="size-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="grid size-full place-items-center font-display text-4xl font-bold text-muted-foreground/30">
            {p.title.charAt(0)}
          </div>
        )}
        {p.category && (
          <span className="absolute top-4 right-4 rounded-full bg-background/90 px-3 py-1 text-xs font-bold backdrop-blur">
            {p.category.name}
          </span>
        )}
        {p.is_featured && (
          <span className="absolute top-4 left-4 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
            مميز
          </span>
        )}
      </Link>
      <div className={`flex flex-1 flex-col ${large ? "p-6 md:p-7" : "p-6"}`}>
        {large && p.category && (
          <p className="mb-1.5 text-xs font-bold text-primary">{p.category.name}</p>
        )}
        <h3 className={large ? "text-2xl font-bold" : "text-xl font-bold"}>{p.title}</h3>
        {p.short_description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {p.short_description}
          </p>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <Link
            to="/projects/$slug"
            params={{ slug: p.slug }}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            عرض المشروع <ArrowUpLeft className="size-4" />
          </Link>
          {p.website_url && (
            <a
              href={p.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold transition-colors hover:border-foreground"
            >
              زيارة الموقع <ExternalLink className="size-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
