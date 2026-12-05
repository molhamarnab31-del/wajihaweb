import { Link } from "@tanstack/react-router";
import { Check, ArrowLeft } from "lucide-react";
import { CATEGORY_LABEL, type ServiceCategory } from "@/lib/services-data";
import { serviceIcon } from "@/lib/service-icons";
import type { PublicService } from "@/lib/public.functions";

export function ServiceCard({ service, index }: { service: PublicService; index: number }) {
  const Icon = serviceIcon(service.icon);
  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 0.05}s` }}
      className="animate-rise group relative flex flex-col rounded-3xl border border-border bg-card p-7 transition-all duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground transition-all duration-500 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="size-6" aria-hidden />
        </span>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          {CATEGORY_LABEL[service.category as ServiceCategory] ?? service.category}
        </span>
      </div>
      <h3 className="mt-6 text-lg font-bold">{service.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {service.short_description}
      </p>
      <ul className="mt-5 grid gap-2 text-sm">
        {service.features.slice(0, 4).map((f) => (
          <li key={f} className="flex items-center gap-2">
            <Check className="size-4 shrink-0 text-primary" aria-hidden />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <Link
        to="/services/$slug"
        params={{ slug: service.slug }}
        className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-primary transition-all after:absolute after:inset-0 after:rounded-3xl hover:gap-2.5"
      >
        اعرف المزيد <ArrowLeft className="size-4" aria-hidden />
      </Link>
    </article>
  );
}
