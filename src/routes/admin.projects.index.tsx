import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/admin/ui";
import { removeImages } from "@/lib/storage";

export const Route = createFileRoute("/admin/projects/")({ component: AdminProjects });

export const adminProjectsKey = ["admin", "projects"];

function AdminProjects() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: adminProjectsKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("id,title,slug,cover_image,is_published,is_featured,year,category:categories(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin"] });
    qc.invalidateQueries({ queryKey: ["projects"] });
    qc.invalidateQueries({ queryKey: ["project"] });
    qc.invalidateQueries({ queryKey: ["site"] });
  };

  async function toggle(id: string, patch: { is_published?: boolean; is_featured?: boolean }) {
    const { error } = await supabase.from("projects").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    refresh();
  }

  async function remove(id: string, title: string, cover: string | null) {
    if (!confirm(`حذف المشروع "${title}" نهائيًا؟`)) return;
    const { data: imgs } = await supabase
      .from("project_images")
      .select("image_url")
      .eq("project_id", id);
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) return toast.error(error.message);
    await removeImages([cover, ...(imgs ?? []).map((i) => i.image_url)]);
    toast.success("تم حذف المشروع");
    refresh();
  }

  return (
    <div>
      <PageHeader
        title="المشاريع"
        desc="أضف وعدّل وانشر مشاريعك."
        action={
          <Link
            to="/admin/projects/new"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
          >
            + إضافة مشروع
          </Link>
        }
      />
      {isLoading ? (
        <p className="text-muted-foreground">جارٍ التحميل...</p>
      ) : !data?.length ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center text-muted-foreground">
          لا توجد مشاريع بعد.
        </div>
      ) : (
        <div className="grid gap-3">
          {data.map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-3 sm:flex-row sm:items-center"
            >
              <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-36">
                {p.cover_image && (
                  <img src={p.cover_image} alt="" className="size-full object-cover object-top" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold">{p.title}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.is_published ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}
                  >
                    {p.is_published ? "منشور" : "مخفي"}
                  </span>
                  {p.is_featured && (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">
                      مميز
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {(p.category as { name: string } | null)?.name ?? "بدون تصنيف"} · {p.year ?? "—"}{" "}
                  · <span dir="ltr">/{p.slug}</span>
                </p>
              </div>
              <div className="flex gap-1.5">
                <IconBtn
                  title={p.is_published ? "إخفاء" : "نشر"}
                  onClick={() => toggle(p.id, { is_published: !p.is_published })}
                >
                  {p.is_published ? <EyeOff /> : <Eye />}
                </IconBtn>
                <IconBtn
                  title="تمييز"
                  active={p.is_featured}
                  onClick={() => toggle(p.id, { is_featured: !p.is_featured })}
                >
                  <Star />
                </IconBtn>
                <Link
                  to="/admin/projects/$id"
                  params={{ id: p.id }}
                  title="تعديل"
                  className="grid size-9 place-items-center rounded-lg border border-border hover:bg-secondary [&_svg]:size-4"
                >
                  <Pencil />
                </Link>
                <IconBtn title="حذف" danger onClick={() => remove(p.id, p.title, p.cover_image)}>
                  <Trash2 />
                </IconBtn>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  title,
  active,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`grid size-9 place-items-center rounded-lg border [&_svg]:size-4 ${
        active
          ? "border-primary bg-accent text-primary"
          : danger
            ? "border-border text-destructive hover:bg-destructive/10"
            : "border-border hover:bg-secondary"
      }`}
    >
      {children}
    </button>
  );
}
