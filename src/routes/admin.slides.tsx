import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { adminField, PageHeader, Panel } from "@/components/admin/ui";
import { removeImages, uploadImage } from "@/lib/storage";

export const Route = createFileRoute("/admin/slides")({ component: Slides });

type Slide = {
  id: string;
  image_url: string;
  title: string | null;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
};

function Slides() {
  const qc = useQueryClient();
  const key = ["admin", "slides"];
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase.from("hero_slides").select("*").order("sort_order");
      if (error) throw error;
      return data as Slide[];
    },
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: key });
    qc.invalidateQueries({ queryKey: ["site"] });
  };

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let order = (data?.at(-1)?.sort_order ?? -1) + 1;
    try {
      for (const f of Array.from(files)) {
        const url = await uploadImage(f, "slides");
        const { error } = await supabase
          .from("hero_slides")
          .insert({ image_url: url, sort_order: order++ });
        if (error) throw error;
      }
      toast.success("تمت إضافة الصور");
    } catch (e) {
      toast.error((e as Error).message);
    }
    setBusy(false);
    refresh();
  }

  async function update(id: string, patch: Partial<Slide>) {
    const { error } = await supabase.from("hero_slides").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    refresh();
  }

  async function del(s: Slide) {
    if (!confirm("حذف هذه الصورة؟")) return;
    const { error } = await supabase.from("hero_slides").delete().eq("id", s.id);
    if (error) return toast.error(error.message);
    await removeImages([s.image_url]);
    refresh();
  }

  async function move(i: number, dir: -1 | 1) {
    if (!data?.[i + dir]) return;
    const list = [...data];
    [list[i], list[i + dir]] = [list[i + dir], list[i]];
    await Promise.all(
      list.map((s, idx) => supabase.from("hero_slides").update({ sort_order: idx }).eq("id", s.id)),
    );
    refresh();
  }

  return (
    <div>
      <PageHeader
        title="الصور الشفافة القلابة"
        desc="تظهر بجوار نص الواجهة الرئيسية وتتبدل تلقائيًا كل 5 ثوانٍ. استخدم PNG أو WebP بخلفية شفافة لأفضل نتيجة."
      />
      <label className="mb-6 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-card py-8 text-sm font-bold hover:bg-secondary">
        {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />} رفع
        صور شفافة (يمكن اختيار عدة صور)
        <input
          type="file"
          accept="image/png,image/webp"
          multiple
          hidden
          onChange={(e) => onFiles(e.target.files)}
        />
      </label>
      {!data?.length ? (
        <p className="text-center text-muted-foreground">لا توجد صور بعد.</p>
      ) : (
        <div className="grid gap-3">
          {data.map((s, i) => (
            <Panel key={s.id} className="flex flex-col gap-3 !p-3 md:flex-row md:items-center">
              <img
                src={s.image_url}
                alt=""
                className="aspect-[4/3] w-full rounded-xl border border-border bg-secondary/40 object-contain p-2 md:w-56"
              />
              <div className="grid flex-1 gap-2">
                <input
                  defaultValue={s.title ?? ""}
                  placeholder="عنوان يظهر على الصورة (اختياري)"
                  maxLength={120}
                  className={adminField}
                  onBlur={(e) =>
                    e.target.value !== (s.title ?? "") &&
                    update(s.id, { title: e.target.value.trim() || null })
                  }
                />
                <input
                  defaultValue={s.link_url ?? ""}
                  placeholder="رابط عند الضغط (اختياري)"
                  dir="ltr"
                  maxLength={500}
                  className={adminField}
                  onBlur={(e) =>
                    e.target.value !== (s.link_url ?? "") &&
                    update(s.id, { link_url: e.target.value.trim() || null })
                  }
                />
              </div>
              <div className="flex items-center gap-1.5 [&_button]:grid [&_button]:size-9 [&_button]:place-items-center [&_button]:rounded-lg [&_button]:border [&_svg]:size-4">
                <label className="ml-2 flex items-center gap-1.5 text-sm">
                  <input
                    type="checkbox"
                    checked={s.is_active}
                    onChange={(e) => update(s.id, { is_active: e.target.checked })}
                    className="size-4 accent-primary"
                  />{" "}
                  ظاهر
                </label>
                <button aria-label="أعلى" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp />
                </button>
                <button
                  aria-label="أسفل"
                  disabled={i === data.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown />
                </button>
                <button aria-label="حذف" className="text-destructive" onClick={() => del(s)}>
                  <Trash2 />
                </button>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
