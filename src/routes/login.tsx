import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "تسجيل دخول الإدارة | واجهة" },
      { name: "description", content: "تسجيل دخول لوحة التحكم." },
      { property: "og:title", content: "تسجيل دخول الإدارة" },
      { property: "og:description", content: "تسجيل دخول لوحة التحكم." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Login,
});

const creds = z.object({
  email: z.string().trim().email("بريد غير صحيح").max(255),
  password: z.string().min(8, "كلمة المرور 8 أحرف على الأقل").max(72),
});

const field =
  "h-12 w-full rounded-xl border border-input bg-card px-4 text-sm outline-none focus:border-primary";

function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [adminExists, setAdminExists] = useState(true);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ t: "err" | "ok"; m: string } | null>(null);

  useEffect(() => {
    supabase.rpc("admin_exists").then(({ data }) => setAdminExists(data !== false));
  }, []);

  async function afterSignIn() {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data: exists } = await supabase.rpc("admin_exists");
    if (exists === false) await supabase.rpc("claim_first_admin");
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: u.user.id,
      _role: "admin",
    });
    if (isAdmin) navigate({ to: "/admin", replace: true });
    else {
      await supabase.auth.signOut();
      setMsg({ t: "err", m: "هذا الحساب لا يملك صلاحية الإدارة." });
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = creds.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setMsg({ t: "err", m: parsed.error.issues[0].message });
    setLoading(true);
    setMsg(null);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword(parsed.data);
      if (error) setMsg({ t: "err", m: "بيانات الدخول غير صحيحة أو لم يتم تأكيد البريد." });
      else await afterSignIn();
    } else {
      const { data, error } = await supabase.auth.signUp({
        ...parsed.data,
        options: { emailRedirectTo: `${window.location.origin}/login` },
      });
      if (error) setMsg({ t: "err", m: error.message });
      else if (data.session) await afterSignIn();
      else setMsg({ t: "ok", m: "تم إنشاء الحساب. افتح بريدك لتأكيده ثم سجّل الدخول." });
    }
    setLoading(false);
  }

  return (
    <div className="grid min-h-screen place-items-center bg-grid px-4">
      <div className="w-full max-w-md rounded-[2rem] border border-border bg-card p-8 shadow-card">
        <Logo />
        <h1 className="mt-8 text-2xl font-black">
          {mode === "in" ? "تسجيل دخول الإدارة" : "إنشاء حساب المدير الأول"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "in"
            ? "هذه الصفحة مخصصة لإدارة الموقع فقط."
            : "أول حساب يتم تفعيله يحصل على صلاحية المدير."}
        </p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <input
            name="email"
            type="email"
            placeholder="البريد الإلكتروني"
            dir="ltr"
            className={`${field} text-right`}
            autoComplete="email"
          />
          <input
            name="password"
            type="password"
            placeholder="كلمة المرور"
            dir="ltr"
            className={`${field} text-right`}
            autoComplete={mode === "in" ? "current-password" : "new-password"}
          />
          {msg && (
            <p className={`text-sm ${msg.t === "err" ? "text-destructive" : "text-success"}`}>
              {msg.m}
            </p>
          )}
          <Button type="submit" variant="hero" size="xl" disabled={loading}>
            {loading && <Loader2 className="animate-spin" />}{" "}
            {mode === "in" ? "دخول" : "إنشاء الحساب"}
          </Button>
        </form>
        {!adminExists && (
          <button
            className="mt-4 w-full text-center text-sm font-bold text-primary"
            onClick={() => setMode(mode === "in" ? "up" : "in")}
          >
            {mode === "in" ? "لا يوجد مدير بعد؟ أنشئ حساب المدير" : "لديك حساب؟ سجّل الدخول"}
          </button>
        )}
      </div>
    </div>
  );
}
