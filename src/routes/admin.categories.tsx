import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminField, PageHeader, Panel } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/categories")({ component: Categories });

const schema = z.object({
  name: z.string().trim().min(1, "الاسم مطلوب").max(60),
  slug: z
    .string()
    .trim()
    .min(1, "الرابط مطلوب")
    .max(60)
    .regex(/^[a-z0-9-]+$/, "الرابط بالإنجليزية وشرطات فقط"),
});

type Cat = { id: string; name: string; slug: string; sort_order: number; is_active: boolean };

function Categories() {
  const qc = useQueryClient();
  const key = ["admin", "categories"];
  const { data } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data as Cat[];
    },
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin"] });
    qc.invalidateQueries({ queryKey: ["categories"] });
    qc.invalidateQueries({ queryKey: ["projects"] });
  };

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const p = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!p.success) return toast.error(p.error.issues[0].message);
    const sort = (data?.at(-1)?.sort_order ?? 0) + 1;
    const { error } = await supabase
      .from("categories")
      .insert({ name: p.data.name, slug: p.data.slug, sort_order: sort });
    if (error) return toast.error(error.code === "23505" ? "الرابط مستخدم" : error.message);
    form.reset();
    toast.success("تمت الإضافة");
    refresh();
  }

  async function update(id: string, patch: Partial<Cat>) {
    const { error } = await supabase.from("categories").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    refresh();
  }

  async function remove(c: Cat) {
    if (!confirm(`حذف التصنيف "${c.name}"؟ ستصبح مشاريعه بدون تصنيف.`)) return;
    const { error } = await supabase.from("categories").delete().eq("id", c.id);
    if (error) return toast.error(error.message);
    refresh();
  }

  return (
    <div>
      <PageHeader title="التصنيفات" desc="هذه التصنيفات تظهر كفلاتر في صفحة الأعمال." />
      <Panel className="mb-6">
        <form onSubmit={add} className="flex flex-col gap-3 sm:flex-row">
          <input name="name" placeholder="اسم التصنيف" className={adminField} />
          <input name="slug" placeholder="slug (english)" dir="ltr" className={adminField} />
          <Button type="submit" variant="hero" className="h-11 shrink-0 px-6">
            إضافة
          </Button>
        </form>
      </Panel>
      <div className="grid gap-2">
        {data?.map((c) => (
          <CatRow key={c.id} c={c} onUpdate={update} onRemove={remove} />
        ))}
      </div>
    </div>
  );
}

function CatRow({
  c,
  onUpdate,
  onRemove,
}: {
  c: Cat;
  onUpdate: (id: string, p: Partial<Cat>) => void;
  onRemove: (c: Cat) => void;
}) {
  const [name, setName] = useState(c.name);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3">
      <input
        type="number"
        defaultValue={c.sort_order}
        onBlur={(e) =>
          Number(e.target.value) !== c.sort_order &&
          onUpdate(c.id, { sort_order: Number(e.target.value) })
        }
        className={`${adminField} w-20`}
        title="الترتيب"
      />
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() =>
          name.trim() && name !== c.name && onUpdate(c.id, { name: name.trim().slice(0, 60) })
        }
        className={`${adminField} min-w-40 flex-1`}
      />
      <span className="text-xs text-muted-foreground" dir="ltr">
        {c.slug}
      </span>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={c.is_active}
          onChange={(e) => onUpdate(c.id, { is_active: e.target.checked })}
          className="size-4 accent-primary"
        />{" "}
        مفعّل
      </label>
      <button
        aria-label="حذف"
        onClick={() => onRemove(c)}
        className="grid size-9 place-items-center rounded-lg border text-destructive"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
