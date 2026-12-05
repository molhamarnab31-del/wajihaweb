import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ProjectCard } from "./ProjectCard";
import type { PublicProject } from "@/lib/public.functions";

export function ProjectsBrowser({
  projects,
  categories,
  limit,
  large,
}: {
  projects: PublicProject[];
  categories: { id: string; name: string; slug: string }[];
  limit?: number;
  large?: boolean;
}) {
  const [cat, setCat] = useState<string>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return projects.filter((p) => {
      if (cat !== "all" && p.category?.id !== cat) return false;
      if (!term) return true;
      const hay = [
        p.title,
        p.short_description,
        p.description,
        p.category?.name,
        ...(p.keywords ?? []),
        ...(p.technologies ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(term);
    });
  }, [projects, cat, q]);

  const shown = limit ? filtered.slice(0, limit) : filtered;

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
          {[{ id: "all", name: "الكل" }, ...categories].map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                cat === c.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <label className="relative w-full lg:w-80">
          <Search className="absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن مشروع..."
            className="h-12 w-full rounded-full border border-border bg-card pr-11 pl-4 text-sm outline-none transition-colors focus:border-primary"
          />
        </label>
      </div>

      {shown.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-border py-20 text-center text-muted-foreground">
          {projects.length === 0 ? "لا توجد مشاريع منشورة بعد." : "لا توجد نتائج مطابقة لبحثك."}
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <ProjectCard key={p.id} p={p} large={large} />
          ))}
        </div>
      )}
    </div>
  );
}
