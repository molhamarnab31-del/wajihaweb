import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Eye,
  EyeOff,
  FolderKanban,
  Inbox,
  MousePointerClick,
  Sparkles,
  Trophy,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, Panel } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

async function countProjects(publishedOnly = false) {
  const query = supabase.from("projects").select("id", { count: "exact", head: true });
  const { count, error } = publishedOnly ? await query.eq("is_published", true) : await query;
  if (error) throw error;
  return count ?? 0;
}

async function countLeads(status?: "new") {
  const query = supabase.from("leads").select("id", { count: "exact", head: true });
  const { count, error } = status ? await query.eq("status", status) : await query;
  if (error) throw error;
  return count ?? 0;
}

type TopProject = { id: string; title: string; clicks: number };

async function fetchClickStats(): Promise<{ totalClicks: number; top: TopProject[] }> {
  const [{ data: clicks, error: e1 }, { data: projs, error: e2 }] = await Promise.all([
    supabase.from("project_clicks").select("project_id"),
    supabase.from("projects").select("id, title"),
  ]);
  if (e1 || e2) return { totalClicks: 0, top: [] };
  const titles = new Map((projs ?? []).map((p) => [p.id, p.title]));
  const counts = new Map<string, number>();
  for (const c of clicks ?? []) counts.set(c.project_id, (counts.get(c.project_id) ?? 0) + 1);
  const top = [...counts.entries()]
    .map(([id, clicks]) => ({ id, title: titles.get(id) ?? "مشروع محذوف", clicks }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 10);
  return { totalClicks: (clicks ?? []).length, top };
}

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async () => {
      const [total, pub, leads, fresh] = await Promise.all([
        countProjects(),
        countProjects(true),
        countLeads(),
        countLeads("new"),
      ]);
      return { total, pub, hidden: total - pub, leads, fresh };
    },
  });
  const { data: clickStats } = useQuery({
    queryKey: ["admin", "project-clicks"],
    queryFn: fetchClickStats,
  });

  const cards = [
    { l: "عدد المشاريع", v: data?.total, icon: FolderKanban },
    { l: "المشاريع المنشورة", v: data?.pub, icon: Eye },
    { l: "المشاريع المخفية", v: data?.hidden, icon: EyeOff },
    { l: "طلبات العملاء", v: data?.leads, icon: Inbox },
    { l: "الطلبات الجديدة", v: data?.fresh, icon: Sparkles, hot: true },
    { l: "نقرات «أريد موقعًا مشابهًا»", v: clickStats?.totalClicks, icon: MousePointerClick },
  ];

  const maxClicks = clickStats?.top[0]?.clicks ?? 1;

  return (
    <div>
      <PageHeader title="نظرة عامة" desc="ملخص سريع لحالة موقعك." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Panel key={c.l} className={c.hot ? "border-primary/40 bg-accent" : ""}>
            <c.icon className={`size-5 ${c.hot ? "text-primary" : "text-muted-foreground"}`} />
            <p className="mt-4 font-display text-4xl font-black">{c.v ?? "—"}</p>
            <p className="mt-1 text-sm text-muted-foreground">{c.l}</p>
          </Panel>
        ))}
      </div>

      <Panel className="mt-6">
        <div className="flex items-center gap-2">
          <Trophy className="size-5 text-primary" />
          <h2 className="text-lg font-bold">المشاريع الأكثر جذبًا للعملاء</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          عدد النقرات على زر «أريد موقعًا مشابهًا» لكل مشروع.
        </p>
        {clickStats && clickStats.top.length > 0 ? (
          <ul className="mt-5 space-y-3">
            {clickStats.top.map((t, i) => (
              <li key={t.id} className="flex items-center gap-3">
                <span className="w-6 text-center font-display text-sm font-black text-muted-foreground">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-bold">{t.title}</span>
                    <span className="shrink-0 font-display font-black text-primary">
                      {t.clicks}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.max(4, (t.clicks / maxClicks) * 100)}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 text-sm text-muted-foreground">لا توجد نقرات مسجلة بعد.</p>
        )}
      </Panel>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/admin/projects/new"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
        >
          + إضافة مشروع
        </Link>
        <Link
          to="/admin/leads"
          className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-bold"
        >
          عرض الطلبات
        </Link>
      </div>
    </div>
  );
}
