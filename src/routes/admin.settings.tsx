import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminField, Field, PageHeader, Panel } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/settings")({ component: Settings });

const t = (max: number) => z.string().trim().max(max);
const schema = z.object({
  site_name: t(60).min(1, "اسم الموقع مطلوب"),
  tagline: t(120),
  hero_title: t(200),
  hero_subtitle: t(400),
  email: z.string().trim().email("بريد غير صحيح").max(255).or(z.literal("")),
  phone: t(30),
  whatsapp: t(30),
  address: t(200),
  seo_description: t(300),
});

function Settings() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const [s, social] = await Promise.all([
        supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
        supabase.from("social_links").select("*").order("sort_order"),
      ]);
      if (s.error) throw s.error;
      return { s: s.data, social: social.data ?? [] };
    },
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["site"] });
    qc.invalidateQueries({ queryKey: ["admin", "settings"] });
  };

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const p = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!p.success) return toast.error(p.error.issues[0].message);
    const row = Object.fromEntries(
      Object.entries(p.data).map(([k, v]) => [k, v === "" && k !== "site_name" ? null : v]),
    );
    const { error } = await supabase
      .from("site_settings")
      .upsert({ id: 1, site_name: p.data.site_name, ...row });
    if (error) return toast.error(error.message);
    toast.success("تم حفظ الإعدادات");
    refresh();
  }

  async function addSocial(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const p = z
      .object({ platform: t(40).min(1), url: z.string().trim().url().max(500) })
      .safeParse(Object.fromEntries(new FormData(form)));
    if (!p.success) return toast.error("أدخل اسم المنصة ورابطًا صحيحًا");
    const { error } = await supabase
      .from("social_links")
      .insert({ platform: p.data.platform, url: p.data.url, sort_order: data?.social.length ?? 0 });
    if (error) return toast.error(error.message);
    form.reset();
    refresh();
  }

  async function delSocial(id: string) {
    const { error } = await supabase.from("social_links").delete().eq("id", id);
    if (error) return toast.error(error.message);
    refresh();
  }

  if (!data) return <p className="text-muted-foreground">جارٍ التحميل...</p>;
  const s = data.s;
  return (
    <div className="grid gap-6">
      <PageHeader title="إعدادات الموقع" />
      <Panel>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Field label="اسم الموقع *">
            <input name="site_name" defaultValue={s?.site_name ?? ""} className={adminField} />
          </Field>
          <Field label="الشعار النصي">
            <input name="tagline" defaultValue={s?.tagline ?? ""} className={adminField} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="عنوان الواجهة">
              <input name="hero_title" defaultValue={s?.hero_title ?? ""} className={adminField} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="نص الواجهة">
              <textarea
                name="hero_subtitle"
                rows={2}
                defaultValue={s?.hero_subtitle ?? ""}
                className={`${adminField} h-auto py-2.5`}
              />
            </Field>
          </div>
          <Field label="البريد الإلكتروني">
            <input name="email" dir="ltr" defaultValue={s?.email ?? ""} className={adminField} />
          </Field>
          <Field label="الهاتف">
            <input name="phone" dir="ltr" defaultValue={s?.phone ?? ""} className={adminField} />
          </Field>
          <Field label="واتساب">
            <input
              name="whatsapp"
              dir="ltr"
              defaultValue={s?.whatsapp ?? ""}
              className={adminField}
            />
          </Field>
          <Field label="العنوان">
            <input name="address" defaultValue={s?.address ?? ""} className={adminField} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="وصف SEO">
              <textarea
                name="seo_description"
                rows={2}
                defaultValue={s?.seo_description ?? ""}
                className={`${adminField} h-auto py-2.5`}
              />
            </Field>
          </div>
          <Button type="submit" variant="hero" size="xl" className="sm:col-span-2 sm:w-fit">
            حفظ الإعدادات
          </Button>
        </form>
      </Panel>
      <Panel>
        <p className="mb-4 font-bold">روابط التواصل الاجتماعي</p>
        <div className="mb-4 grid gap-2">
          {data.social.map((l) => (
            <div
              key={l.id}
              className="flex items-center gap-3 rounded-xl border border-border p-2.5 text-sm"
            >
              <span className="font-bold">{l.platform}</span>
              <span className="flex-1 truncate text-muted-foreground" dir="ltr">
                {l.url}
              </span>
              <button aria-label="حذف" onClick={() => delSocial(l.id)} className="text-destructive">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={addSocial} className="flex flex-col gap-3 sm:flex-row">
          <input name="platform" placeholder="Instagram" className={adminField} />
          <input name="url" placeholder="https://" dir="ltr" className={adminField} />
          <Button type="submit" variant="ink" className="h-11 shrink-0 px-6">
            إضافة
          </Button>
        </form>
      </Panel>
    </div>
  );
}
