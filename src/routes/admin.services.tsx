import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminField, Field, PageHeader, Panel } from "@/components/admin/ui";
import { SERVICE_ICONS, serviceIcon } from "@/lib/service-icons";
import { CATEGORIES } from "@/lib/services-data";
import type { ServiceFaq, ServiceStep } from "@/lib/public.functions";

export const Route = createFileRoute("/admin/services")({ component: AdminServices });

type Row = {
  id?: string;
  slug: string;
  icon: string;
  title: string;
  category: string;
  short_description: string;
  description: string;
  features: string[];
  deliverables: string[];
  process_steps: ServiceStep[];
  faqs: ServiceFaq[];
  technologies: string[];
  whatsapp_message: string;
  sort_order: number;
  is_active: boolean;
};

const area =
  "w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary";
const lines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

const schema = z.object({
  title: z.string().trim().min(1, "اسم الخدمة مطلوب").max(150),
  slug: z
    .string()
    .trim()
    .min(1, "رابط الخدمة مطلوب")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "الرابط: أحرف إنجليزية صغيرة وأرقام وشرطة فقط"),
});

const empty = (sort: number): Row => ({
  slug: "",
  icon: "Sparkles",
  title: "",
  category: "dev",
  short_description: "",
  description: "",
  features: [],
  deliverables: [],
  technologies: [],
  whatsapp_message: "",
  sort_order: sort,
  is_active: true,
  process_steps: [
    { title: "التعرّف على احتياجك", desc: "نستمع لفكرتك وأهدافك ونحدد المتطلبات بدقة." },
    { title: "التخطيط وعرض السعر", desc: "نرسل لك خطة عمل واضحة بالمراحل والتكلفة والمدة." },
    { title: "التنفيذ والمراجعة", desc: "ننفذ العمل ونشاركك التقدم لتراجع وتطلب التعديلات." },
    { title: "التسليم والدعم", desc: "نسلّم العمل كاملًا ونبقى معك للدعم بعد التسليم." },
  ],
  faqs: [],
});

function AdminServices() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Row | null>(null);
  const { data } = useQuery({
    queryKey: ["admin", "services"],
    queryFn: async () => {
      const { data, error } = await supabase.from("services").select("*").order("sort_order");
      if (error) throw error;
      return data as unknown as Row[];
    },
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "services"] });
    qc.invalidateQueries({ queryKey: ["services"] });
    qc.invalidateQueries({ queryKey: ["service"] });
  };

  async function toggle(r: Row) {
    const { error } = await supabase
      .from("services")
      .update({ is_active: !r.is_active })
      .eq("id", r.id!);
    if (error) return toast.error(error.message);
    refresh();
  }
  async function remove(r: Row) {
    if (!confirm(`حذف خدمة "${r.title}"؟`)) return;
    const { error } = await supabase.from("services").delete().eq("id", r.id!);
    if (error) return toast.error(error.message);
    toast.success("تم الحذف");
    refresh();
  }

  if (editing)
    return (
      <Editor
        row={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          refresh();
          setEditing(null);
        }}
      />
    );

  return (
    <div>
      <PageHeader
        title="الخدمات"
        desc="كل خدمة لها صفحة تفاصيل مستقلة في الموقع. عدّل محتواها من هنا."
        action={
          <Button
            variant="hero"
            className="h-11 px-5"
            onClick={() => setEditing(empty((data?.at(-1)?.sort_order ?? 0) + 1))}
          >
            <Plus className="size-4" /> خدمة جديدة
          </Button>
        }
      />
      <div className="grid gap-3">
        {data?.map((r) => {
          const I = serviceIcon(r.icon);
          return (
            <div
              key={r.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                <I className="size-5" />
              </span>
              <div className="min-w-40 flex-1">
                <p className="font-bold">{r.title}</p>
                <p className="text-xs text-muted-foreground" dir="ltr">
                  /services/{r.slug}
                </p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={r.is_active}
                  onChange={() => toggle(r)}
                  className="size-4 accent-primary"
                />{" "}
                ظاهرة
              </label>
              <a
                href={`/services/${r.slug}`}
                target="_blank"
                rel="noreferrer"
                aria-label="عرض"
                className="grid size-9 place-items-center rounded-lg border"
              >
                <ExternalLink className="size-4" />
              </a>
              <button
                aria-label="تعديل"
                onClick={() =>
                  setEditing({
                    ...r,
                    short_description: r.short_description ?? "",
                    description: r.description ?? "",
                    whatsapp_message: r.whatsapp_message ?? "",
                  })
                }
                className="grid size-9 place-items-center rounded-lg border"
              >
                <Pencil className="size-4" />
              </button>
              <button
                aria-label="حذف"
                onClick={() => remove(r)}
                className="grid size-9 place-items-center rounded-lg border text-destructive"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          );
        })}
        {data?.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">لا توجد خدمات بعد.</p>
        )}
      </div>
    </div>
  );
}

function Editor({ row, onClose, onSaved }: { row: Row; onClose: () => void; onSaved: () => void }) {
  const [r, setR] = useState<Row>(row);
  const [features, setFeatures] = useState(row.features.join("\n"));
  const [deliverables, setDeliverables] = useState(row.deliverables.join("\n"));
  const [tech, setTech] = useState(row.technologies.join("\n"));
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof Row>(k: K, v: Row[K]) => setR((p) => ({ ...p, [k]: v }));

  async function save() {
    const p = schema.safeParse({ title: r.title, slug: r.slug });
    if (!p.success) return toast.error(p.error.issues[0].message);
    setSaving(true);
    const payload = {
      slug: r.slug.trim(),
      icon: r.icon,
      title: r.title.trim(),
      category: r.category,
      short_description: r.short_description.trim() || null,
      description: r.description.trim() || null,
      features: lines(features),
      deliverables: lines(deliverables),
      technologies: lines(tech),
      process_steps: r.process_steps.filter((s) => s.title.trim()),
      faqs: r.faqs.filter((f) => f.q.trim() && f.a.trim()),
      whatsapp_message: r.whatsapp_message.trim() || null,
      sort_order: r.sort_order,
      is_active: r.is_active,
    };
    const { error } = r.id
      ? await supabase.from("services").update(payload).eq("id", r.id)
      : await supabase.from("services").insert(payload);
    setSaving(false);
    if (error)
      return toast.error(error.code === "23505" ? "رابط الخدمة مستخدم من قبل" : error.message);
    toast.success("تم الحفظ");
    onSaved();
  }

  return (
    <div>
      <PageHeader
        title={r.id ? `تعديل: ${row.title}` : "خدمة جديدة"}
        action={
          <Button variant="outline" className="h-11 rounded-xl" onClick={onClose}>
            <X className="size-4" /> رجوع
          </Button>
        }
      />
      <div className="grid gap-5">
        <Panel className="grid gap-4 md:grid-cols-2">
          <Field label="اسم الخدمة">
            <input
              value={r.title}
              onChange={(e) => set("title", e.target.value)}
              className={adminField}
            />
          </Field>
          <Field label="رابط الصفحة" hint="مثال: web-design">
            <input
              dir="ltr"
              value={r.slug}
              onChange={(e) => set("slug", e.target.value.toLowerCase())}
              className={adminField}
            />
          </Field>
          <Field label="التصنيف">
            <select
              value={r.category}
              onChange={(e) => set("category", e.target.value)}
              className={adminField}
            >
              {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="الترتيب">
            <input
              type="number"
              value={r.sort_order}
              onChange={(e) => set("sort_order", Number(e.target.value))}
              className={adminField}
            />
          </Field>
          <div className="md:col-span-2">
            <span className="mb-1.5 block text-sm font-bold">الأيقونة</span>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SERVICE_ICONS).map(([name, I]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => set("icon", name)}
                  aria-label={name}
                  className={`grid size-10 place-items-center rounded-xl border transition-colors ${r.icon === name ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/50"}`}
                >
                  <I className="size-5" />
                </button>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">
            <Field label="وصف مختصر (يظهر في البطاقة)">
              <input
                value={r.short_description}
                onChange={(e) => set("short_description", e.target.value)}
                className={adminField}
                maxLength={300}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="الوصف الكامل">
              <textarea
                value={r.description}
                onChange={(e) => set("description", e.target.value)}
                rows={4}
                className={area}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={r.is_active}
              onChange={(e) => set("is_active", e.target.checked)}
              className="size-4 accent-primary"
            />{" "}
            ظاهرة في الموقع
          </label>
        </Panel>

        <Panel className="grid gap-4 md:grid-cols-3">
          <Field label="المميزات" hint="كل ميزة في سطر">
            <textarea
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
              rows={6}
              className={area}
            />
          </Field>
          <Field label="ما الذي يحصل عليه العميل" hint="كل عنصر في سطر">
            <textarea
              value={deliverables}
              onChange={(e) => setDeliverables(e.target.value)}
              rows={6}
              className={area}
            />
          </Field>
          <Field label="التقنيات (اختياري)" hint="كل تقنية في سطر">
            <textarea
              dir="ltr"
              value={tech}
              onChange={(e) => setTech(e.target.value)}
              rows={6}
              className={area}
            />
          </Field>
        </Panel>

        <Panel>
          <h2 className="mb-4 font-black">طريقة التنفيذ</h2>
          <div className="grid gap-3">
            {r.process_steps.map((s, i) => (
              <div
                key={i}
                className="grid gap-2 rounded-xl border border-border p-3 md:grid-cols-[2rem_1fr_2fr_auto] md:items-center"
              >
                <span className="text-sm font-black text-primary">{i + 1}</span>
                <input
                  placeholder="عنوان الخطوة"
                  value={s.title}
                  onChange={(e) =>
                    set(
                      "process_steps",
                      r.process_steps.map((x, j) =>
                        j === i ? { ...x, title: e.target.value } : x,
                      ),
                    )
                  }
                  className={adminField}
                />
                <input
                  placeholder="وصف الخطوة"
                  value={s.desc}
                  onChange={(e) =>
                    set(
                      "process_steps",
                      r.process_steps.map((x, j) => (j === i ? { ...x, desc: e.target.value } : x)),
                    )
                  }
                  className={adminField}
                />
                <button
                  aria-label="حذف"
                  onClick={() =>
                    set(
                      "process_steps",
                      r.process_steps.filter((_, j) => j !== i),
                    )
                  }
                  className="grid size-9 place-items-center rounded-lg border text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
            <Button
              variant="outline"
              className="w-fit rounded-xl"
              onClick={() => set("process_steps", [...r.process_steps, { title: "", desc: "" }])}
            >
              <Plus className="size-4" /> إضافة خطوة
            </Button>
          </div>
        </Panel>

        <Panel>
          <h2 className="mb-4 font-black">أسئلة شائعة خاصة بالخدمة</h2>
          <div className="grid gap-3">
            {r.faqs.map((f, i) => (
              <div key={i} className="grid gap-2 rounded-xl border border-border p-3">
                <div className="flex gap-2">
                  <input
                    placeholder="السؤال"
                    value={f.q}
                    onChange={(e) =>
                      set(
                        "faqs",
                        r.faqs.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)),
                      )
                    }
                    className={adminField}
                  />
                  <button
                    aria-label="حذف"
                    onClick={() =>
                      set(
                        "faqs",
                        r.faqs.filter((_, j) => j !== i),
                      )
                    }
                    className="grid size-11 shrink-0 place-items-center rounded-lg border text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <textarea
                  placeholder="الإجابة"
                  value={f.a}
                  onChange={(e) =>
                    set(
                      "faqs",
                      r.faqs.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)),
                    )
                  }
                  rows={2}
                  className={area}
                />
              </div>
            ))}
            <Button
              variant="outline"
              className="w-fit rounded-xl"
              onClick={() => set("faqs", [...r.faqs, { q: "", a: "" }])}
            >
              <Plus className="size-4" /> إضافة سؤال
            </Button>
          </div>
        </Panel>

        <Panel>
          <Field
            label="رسالة WhatsApp لهذه الخدمة"
            hint="تُرسل تلقائيًا عند ضغط الزائر على زر WhatsApp. اتركها فارغة لاستخدام رسالة افتراضية."
          >
            <textarea
              value={r.whatsapp_message}
              onChange={(e) => set("whatsapp_message", e.target.value)}
              rows={2}
              className={area}
            />
          </Field>
        </Panel>

        <div className="flex gap-3">
          <Button variant="hero" className="h-11 px-8" disabled={saving} onClick={save}>
            {saving ? "جارٍ الحفظ..." : "حفظ الخدمة"}
          </Button>
          <Button variant="outline" className="h-11 rounded-xl" onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </div>
    </div>
  );
}
