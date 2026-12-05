import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { adminField, PageHeader, Panel } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/faqs")({ component: Faqs });

const schema = z.object({
  question: z.string().trim().min(1, "السؤال مطلوب").max(200),
  answer: z.string().trim().min(1, "الإجابة مطلوبة").max(2000),
});

type Faq = { id: string; question: string; answer: string; sort_order: number; is_active: boolean };
const area =
  "w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary";

function Faqs() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "faqs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("faqs").select("*").order("sort_order");
      if (error) throw error;
      return data as Faq[];
    },
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "faqs"] });
    qc.invalidateQueries({ queryKey: ["site"] });
  };

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const p = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!p.success) return toast.error(p.error.issues[0].message);
    const sort = (data?.at(-1)?.sort_order ?? 0) + 1;
    const { error } = await supabase
      .from("faqs")
      .insert({ question: p.data.question, answer: p.data.answer, sort_order: sort });
    if (error) return toast.error(error.message);
    form.reset();
    toast.success("تمت الإضافة");
    refresh();
  }

  async function update(id: string, patch: Partial<Faq>) {
    const { error } = await supabase.from("faqs").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("تم الحفظ");
    refresh();
  }

  async function remove(f: Faq) {
    if (!confirm(`حذف السؤال "${f.question}"؟`)) return;
    const { error } = await supabase.from("faqs").delete().eq("id", f.id);
    if (error) return toast.error(error.message);
    refresh();
  }

  return (
    <div>
      <PageHeader
        title="الأسئلة الشائعة"
        desc="تظهر هذه الأسئلة في صفحة الأسئلة الشائعة المستقلة."
      />
      <Panel className="mb-6">
        <form onSubmit={add} className="grid gap-3">
          <input name="question" placeholder="السؤال" className={adminField} />
          <textarea name="answer" placeholder="الإجابة" rows={3} className={area} />
          <Button type="submit" variant="hero" className="h-11 w-fit px-6">
            إضافة سؤال
          </Button>
        </form>
      </Panel>
      <div className="grid gap-3">
        {data?.map((f) => (
          <FaqRow key={f.id} f={f} onUpdate={update} onRemove={remove} />
        ))}
        {data?.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">لا توجد أسئلة بعد.</p>
        )}
      </div>
    </div>
  );
}

function FaqRow({
  f,
  onUpdate,
  onRemove,
}: {
  f: Faq;
  onUpdate: (id: string, p: Partial<Faq>) => void;
  onRemove: (f: Faq) => void;
}) {
  const [q, setQ] = useState(f.question);
  const [a, setA] = useState(f.answer);
  const dirty = q !== f.question || a !== f.answer;
  return (
    <div className="grid gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="number"
          defaultValue={f.sort_order}
          onBlur={(e) =>
            Number(e.target.value) !== f.sort_order &&
            onUpdate(f.id, { sort_order: Number(e.target.value) })
          }
          className={`${adminField} w-20`}
          title="الترتيب"
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={`${adminField} min-w-48 flex-1`}
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={f.is_active}
            onChange={(e) => onUpdate(f.id, { is_active: e.target.checked })}
            className="size-4 accent-primary"
          />{" "}
          ظاهر
        </label>
        <button
          aria-label="حذف"
          onClick={() => onRemove(f)}
          className="grid size-9 place-items-center rounded-lg border text-destructive"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
      <textarea value={a} onChange={(e) => setA(e.target.value)} rows={3} className={area} />
      {dirty && (
        <Button
          variant="hero"
          className="h-10 w-fit px-5"
          onClick={() => {
            const p = schema.safeParse({ question: q, answer: a });
            if (!p.success) return toast.error(p.error.issues[0].message);
            onUpdate(f.id, p.data);
          }}
        >
          حفظ التعديلات
        </Button>
      )}
    </div>
  );
}
