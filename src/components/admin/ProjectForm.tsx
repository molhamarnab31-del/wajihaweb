import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Star, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminField, Field, Panel } from "./ui";
import { removeImages, uploadImage } from "@/lib/storage";

export type ProjectRow = {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category_id: string | null;
  cover_image: string | null;
  website_url: string | null;
  year: number | null;
  website_type: string | null;
  technologies: string[];
  keywords: string[];
  is_published: boolean;
  is_featured: boolean;
};

const schema = z.object({
  title: z.string().trim().min(2, "اسم المشروع مطلوب").max(150),
  slug: z
    .string()
    .trim()
    .min(2, "الرابط مطلوب")
    .max(120)
    .regex(
      /^[a-z0-9\u0600-\u06FF]+(?:-[a-z0-9\u0600-\u06FF]+)*$/,
      "الرابط: حروف وأرقام وشرطات فقط",
    ),
  short_description: z.string().trim().max(300),
  description: z.string().trim().max(10000),
  category_id: z.string().uuid().nullable(),
  website_url: z.string().trim().url("رابط الموقع غير صحيح").max(500).or(z.literal("")),
  year: z.number().int().min(1990).max(2100).nullable(),
  website_type: z.string().trim().max(100),
});

const slugify = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const splitList = (s: string) =>
  s
    .split(/[,،\n]/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 30);

export function ProjectForm({ initial }: { initial?: ProjectRow }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [cover, setCover] = useState<string | null>(initial?.cover_image ?? null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name,is_active,sort_order,slug,description,icon,created_at")
        .order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin"] });
    qc.invalidateQueries({ queryKey: ["projects"] });
    qc.invalidateQueries({ queryKey: ["project"] });
    qc.invalidateQueries({ queryKey: ["site"] });
  };

  async function onCover(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, "covers");
      const old = cover;
      setCover(url);
      if (initial) {
        const { error } = await supabase
          .from("projects")
          .update({ cover_image: url })
          .eq("id", initial.id);
        if (error) throw error;
        if (old) await removeImages([old]);
        invalidate();
      }
      toast.success("تم رفع صورة الغلاف");
    } catch (e) {
      toast.error((e as Error).message);
    }
    setUploading(false);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const yearStr = String(fd.get("year") || "");
    const parsed = schema.safeParse({
      title,
      slug,
      short_description: String(fd.get("short_description") || ""),
      description: String(fd.get("description") || ""),
      category_id: String(fd.get("category_id") || "") || null,
      website_url: String(fd.get("website_url") || ""),
      year: yearStr ? Number(yearStr) : null,
      website_type: String(fd.get("website_type") || ""),
    });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    const d = parsed.data;
    const row = {
      ...d,
      short_description: d.short_description || null,
      description: d.description || null,
      website_url: d.website_url || null,
      website_type: d.website_type || null,
      cover_image: cover,
      technologies: splitList(String(fd.get("technologies") || "")),
      keywords: splitList(String(fd.get("keywords") || "")),
      is_published: fd.get("is_published") === "on",
      is_featured: fd.get("is_featured") === "on",
    };
    setSaving(true);
    if (initial) {
      const { error } = await supabase.from("projects").update(row).eq("id", initial.id);
      setSaving(false);
      if (error)
        return toast.error(error.code === "23505" ? "هذا الرابط مستخدم لمشروع آخر" : error.message);
      toast.success("تم حفظ التعديلات");
      invalidate();
    } else {
      const { data, error } = await supabase.from("projects").insert(row).select("id").single();
      setSaving(false);
      if (error)
        return toast.error(error.code === "23505" ? "هذا الرابط مستخدم لمشروع آخر" : error.message);
      toast.success("تم إنشاء المشروع — أضف صور المعرض الآن");
      invalidate();
      navigate({ to: "/admin/projects/$id", params: { id: data.id } });
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <form id="project-form" onSubmit={onSubmit} className="grid gap-6">
        <Panel className="grid gap-4 sm:grid-cols-2">
          <Field label="اسم المشروع *">
            <input
              className={adminField}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
          </Field>
          <Field label="الرابط (slug) *" hint={`/projects/${slug || "..."}`}>
            <input
              className={adminField}
              dir="ltr"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
            />
          </Field>
          <Field label="التصنيف">
            <select
              name="category_id"
              className={adminField}
              defaultValue={initial?.category_id ?? ""}
            >
              <option value="">بدون تصنيف</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="نوع الموقع">
            <input
              name="website_type"
              className={adminField}
              defaultValue={initial?.website_type ?? ""}
              placeholder="متجر إلكتروني، موقع تعريفي..."
            />
          </Field>
          <Field label="رابط الموقع الحقيقي">
            <input
              name="website_url"
              className={adminField}
              dir="ltr"
              defaultValue={initial?.website_url ?? ""}
              placeholder="https://"
            />
          </Field>
          <Field label="السنة">
            <input
              name="year"
              type="number"
              className={adminField}
              defaultValue={initial?.year ?? new Date().getFullYear()}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="وصف مختصر">
              <textarea
                name="short_description"
                rows={2}
                maxLength={300}
                className={`${adminField} h-auto py-2.5`}
                defaultValue={initial?.short_description ?? ""}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="الوصف الكامل (عن المشروع)">
              <textarea
                name="description"
                rows={7}
                className={`${adminField} h-auto py-2.5`}
                defaultValue={initial?.description ?? ""}
              />
            </Field>
          </div>
          <Field label="التقنيات المستخدمة" hint="افصل بفاصلة">
            <input
              name="technologies"
              className={adminField}
              dir="ltr"
              defaultValue={initial?.technologies.join(", ") ?? ""}
              placeholder="React, Tailwind"
            />
          </Field>
          <Field label="الكلمات المفتاحية" hint="افصل بفاصلة — تُستخدم في البحث">
            <input
              name="keywords"
              className={adminField}
              defaultValue={initial?.keywords.join("، ") ?? ""}
            />
          </Field>
          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm font-bold">
              <input
                type="checkbox"
                name="is_published"
                defaultChecked={initial?.is_published ?? true}
                className="size-4 accent-primary"
              />{" "}
              منشور
            </label>
            <label className="flex items-center gap-2 text-sm font-bold">
              <input
                type="checkbox"
                name="is_featured"
                defaultChecked={initial?.is_featured ?? false}
                className="size-4 accent-primary"
              />{" "}
              مميز (Featured)
            </label>
          </div>
        </Panel>
        <div className="flex gap-3">
          <Button type="submit" variant="hero" size="xl" disabled={saving || uploading}>
            {saving && <Loader2 className="animate-spin" />}{" "}
            {initial ? "حفظ التعديلات" : "إنشاء المشروع"}
          </Button>
          <Button
            type="button"
            variant="soft"
            size="xl"
            onClick={() => navigate({ to: "/admin/projects" })}
          >
            رجوع
          </Button>
        </div>
      </form>

      <div className="grid h-fit gap-6">
        <Panel>
          <p className="mb-3 text-sm font-bold">صورة الغلاف</p>
          <div className="aspect-[16/10] overflow-hidden rounded-xl border border-dashed border-border bg-muted">
            {cover ? (
              <img src={cover} alt="" className="size-full object-cover object-top" />
            ) : null}
          </div>
          <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-bold hover:bg-secondary">
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}
            {cover ? "تغيير صورة الغلاف" : "رفع صورة الغلاف"}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => onCover(e.target.files?.[0])}
            />
          </label>
        </Panel>
        {initial ? (
          <Gallery
            projectId={initial.id}
            onSetCover={async (url) => {
              const { error } = await supabase
                .from("projects")
                .update({ cover_image: url })
                .eq("id", initial.id);
              if (error) return toast.error(error.message);
              setCover(url);
              invalidate();
              toast.success("تم تعيين صورة الغلاف");
            }}
          />
        ) : (
          <Panel>
            <p className="text-sm text-muted-foreground">
              بعد إنشاء المشروع ستتمكن من رفع صور المعرض وترتيبها.
            </p>
          </Panel>
        )}
      </div>
    </div>
  );
}

function Gallery({
  projectId,
  onSetCover,
}: {
  projectId: string;
  onSetCover: (url: string) => void;
}) {
  const qc = useQueryClient();
  const key = ["admin", "images", projectId];
  const [busy, setBusy] = useState(false);
  const { data: images } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_images")
        .select("*")
        .eq("project_id", projectId)
        .order("sort_order");
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: key });
    qc.invalidateQueries({ queryKey: ["project"] });
  };

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let order = (images?.at(-1)?.sort_order ?? -1) + 1;
    try {
      for (const f of Array.from(files)) {
        const url = await uploadImage(f, `gallery/${projectId}`);
        const { error } = await supabase
          .from("project_images")
          .insert({ project_id: projectId, image_url: url, sort_order: order++ });
        if (error) throw error;
      }
      toast.success("تم رفع الصور");
    } catch (e) {
      toast.error((e as Error).message);
    }
    setBusy(false);
    refresh();
  }

  async function del(id: string, url: string) {
    if (!confirm("حذف هذه الصورة؟")) return;
    const { error } = await supabase.from("project_images").delete().eq("id", id);
    if (error) return toast.error(error.message);
    await removeImages([url]);
    refresh();
  }

  async function move(i: number, dir: -1 | 1) {
    if (!images) return;
    const a = images[i];
    const b = images[i + dir];
    if (!b) return;
    await Promise.all([
      supabase.from("project_images").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("project_images").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    if (a.sort_order === b.sort_order) {
      await Promise.all(
        images.map((img, idx) =>
          supabase
            .from("project_images")
            .update({ sort_order: idx === i ? i + dir : idx === i + dir ? i : idx })
            .eq("id", img.id),
        ),
      );
    }
    refresh();
  }

  return (
    <Panel>
      <p className="mb-3 text-sm font-bold">معرض الصور ({images?.length ?? 0})</p>
      <div className="grid gap-2">
        {images?.map((img, i) => (
          <div
            key={img.id}
            className="flex items-center gap-2 rounded-xl border border-border p-1.5"
          >
            <img
              src={img.image_url}
              alt=""
              className="aspect-[4/3] w-20 shrink-0 rounded-lg object-cover"
            />
            <div className="flex flex-1 flex-wrap justify-end gap-1 [&_button]:grid [&_button]:size-8 [&_button]:place-items-center [&_button]:rounded-lg [&_button]:border [&_svg]:size-3.5">
              <button title="أعلى" aria-label="أعلى" onClick={() => move(i, -1)} disabled={i === 0}>
                <ArrowUp />
              </button>
              <button
                title="أسفل"
                aria-label="أسفل"
                onClick={() => move(i, 1)}
                disabled={i === images.length - 1}
              >
                <ArrowDown />
              </button>
              <button
                title="تعيين كغلاف"
                aria-label="تعيين كغلاف"
                onClick={() => onSetCover(img.image_url)}
              >
                <Star />
              </button>
              <button
                title="حذف"
                aria-label="حذف"
                className="text-destructive"
                onClick={() => del(img.id, img.image_url)}
              >
                <Trash2 />
              </button>
            </div>
          </div>
        ))}
      </div>
      <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border py-3 text-sm font-bold hover:bg-secondary">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} رفع
        صور (يمكن اختيار عدة صور)
        <input
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => onFiles(e.target.files)}
        />
      </label>
    </Panel>
  );
}
