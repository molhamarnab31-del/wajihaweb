import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Images,
  BarChart3,
  Briefcase,
  FolderKanban,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Tags,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/login" });
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: data.user.id,
      _role: "admin",
    });
    if (!isAdmin) throw redirect({ to: "/login" });
    return { user: data.user };
  },
  head: () => ({ meta: [{ title: "لوحة التحكم" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/projects", label: "المشاريع", icon: FolderKanban },
  { to: "/admin/slides", label: "الصور القلابة", icon: Images },
  { to: "/admin/categories", label: "التصنيفات", icon: Tags },
  { to: "/admin/services", label: "الخدمات", icon: Briefcase },
  { to: "/admin/faqs", label: "الأسئلة الشائعة", icon: HelpCircle },
  { to: "/admin/leads", label: "طلبات العملاء", icon: Inbox },
  { to: "/admin/statistics", label: "الإحصائيات", icon: BarChart3 },
  { to: "/admin/settings", label: "الإعدادات", icon: Settings },
] as const;

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-sidebar p-4 text-sidebar-foreground">
      <Link to="/" className="mb-8 flex items-center gap-2 px-2 pt-2">
        <span className="grid size-9 place-items-center rounded-xl bg-sidebar-primary font-display font-black text-sidebar-primary-foreground">
          م
        </span>
        <span className="font-display text-lg font-extrabold">لوحة التحكم</span>
      </Link>
      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            onClick={() => setOpen(false)}
            activeOptions={{ exact: "exact" in n }}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            activeProps={{ className: "!bg-sidebar-accent !text-sidebar-accent-foreground" }}
          >
            <n.icon className="size-4" /> {n.label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-sidebar-border pt-4">
        <p className="truncate px-3 text-xs text-sidebar-foreground/50" dir="ltr">
          {user.email}
        </p>
        <button
          onClick={signOut}
          className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent"
        >
          <LogOut className="size-4" /> تسجيل الخروج
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary/40 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>
      <div className="flex items-center justify-between border-b border-border bg-background px-4 py-3 lg:hidden">
        <span className="font-display font-extrabold">لوحة التحكم</span>
        <button
          aria-label="القائمة"
          onClick={() => setOpen(true)}
          className="grid size-10 place-items-center rounded-full border"
        >
          <Menu className="size-5" />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-72 animate-in slide-in-from-right">
            {sidebar}
            <button
              aria-label="إغلاق"
              onClick={() => setOpen(false)}
              className="absolute top-4 left-4 text-sidebar-foreground"
            >
              <X />
            </button>
          </div>
        </div>
      )}
      <main className="min-w-0 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
