import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

export type BreadcrumbItem = { label: string; to?: string };

/**
 * Visible breadcrumb trail. Mirrors the `BreadcrumbList` JSON-LD emitted by the
 * route so the markup and the structured data always agree.
 */
export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="مسار التنقل" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {i > 0 && <ChevronLeft className="size-3.5 opacity-60" aria-hidden="true" />}
              {item.to && !last ? (
                <Link
                  to={item.to as never}
                  className="font-medium transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={last ? "font-bold text-foreground" : "font-medium"}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
