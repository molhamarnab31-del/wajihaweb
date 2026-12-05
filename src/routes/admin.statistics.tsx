import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminField, Field, PageHeader, Panel } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/statistics")({ component: Stats });

const n = z.coerce.number().int().min(0).max(1000000);
const schema = z.object({
  clients_count: n,
  years_experience: n,
  satisfaction_rate: z.coerce.number().int().min(0).max(100),
  projects_count_override: z.union([z.literal(""), n]),
});

function Stats() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_statistics")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const p = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!p.success) return toast.error("تحقق من القيم المدخلة");
    const row = {
      ...p.data,
      projects_count_override:
        p.data.projects_count_override === "" ? null : p.data.projects_count_override,
    };
    const { error } = await supabase.from("site_statistics").upsert({ id: 1, ...row });
    if (error) return toast.error(error.message);
    toast.success("تم الحفظ");
    qc.invalidateQueries({ queryKey: ["site"] });
    qc.invalidateQueries({ queryKey: ["admin", "stats"] });
  }

  if (!data) return <p className="text-muted-foreground">جارٍ التحميل...</p>;
  return (
    <div>
      <PageHeader title="الإحصائيات" desc="الأرقام المعروضة في الصفحة الرئيسية." />
      <Panel>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Field label="عدد العملاء">
            <input
              name="clients_count"
              type="number"
              defaultValue={data.clients_count}
              className={adminField}
            />
          </Field>
          <Field label="سنوات الخبرة">
            <input
              name="years_experience"
              type="number"
              defaultValue={data.years_experience}
              className={adminField}
            />
          </Field>
          <Field label="نسبة رضا العملاء %">
            <input
              name="satisfaction_rate"
              type="number"
              min={0}
              max={100}
              defaultValue={data.satisfaction_rate}
              className={adminField}
            />
          </Field>
          <Field
            label="عدد المشاريع (اختياري)"
            hint="اتركه فارغًا ليُحسب تلقائيًا من المشاريع المنشورة"
          >
            <input
              name="projects_count_override"
              type="number"
              defaultValue={data.projects_count_override ?? ""}
              className={adminField}
            />
          </Field>
          <Button type="submit" variant="hero" size="xl" className="sm:col-span-2 sm:w-fit">
            حفظ
          </Button>
        </form>
      </Panel>
    </div>
  );
}
