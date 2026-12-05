import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { MessageCircle, Phone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { adminField, PageHeader } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/leads")({ component: Leads });

type Status = Database["public"]["Enums"]["lead_status"];
const STATUS: Record<Status, { l: string; c: string }> = {
  new: { l: "جديد", c: "bg-primary text-primary-foreground" },
  contacted: { l: "تم التواصل", c: "bg-accent text-accent-foreground" },
  in_progress: { l: "قيد التنفيذ", c: "bg-secondary text-foreground" },
  completed: { l: "مكتمل", c: "bg-success/15 text-success" },
  closed: { l: "مغلق", c: "bg-muted text-muted-foreground" },
};

function Leads() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Status | "all">("all");
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "leads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*, project:projects(title,slug)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function setStatus(id: string, status: Status) {
    const { error } = await supabase.from("leads").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin"] });
  }
  async function remove(id: string) {
    if (!confirm("حذف هذا الطلب؟")) return;
    const { error } = await supabase.from("leads").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  const list = (data ?? []).filter((l) => filter === "all" || l.status === filter);

  return (
    <div>
      <PageHeader title="طلبات العملاء" desc={`${data?.length ?? 0} طلب`} />
      <div className="mb-4 flex flex-wrap gap-2">
        {(["all", ...Object.keys(STATUS)] as (Status | "all")[]).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold ${filter === s ? "border-foreground bg-foreground text-background" : "border-border bg-card"}`}
          >
            {s === "all" ? "الكل" : STATUS[s].l}
          </button>
        ))}
      </div>
      {isLoading ? (
        <p className="text-muted-foreground">جارٍ التحميل...</p>
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center text-muted-foreground">
          لا توجد طلبات.
        </div>
      ) : (
        <div className="grid gap-3">
          {list.map((l) => (
            <div key={l.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-lg font-bold">{l.name}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${STATUS[l.status].c}`}
                    >
                      {STATUS[l.status].l}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(l.created_at).toLocaleString("ar-EG")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={l.status}
                    onChange={(e) => setStatus(l.id, e.target.value as Status)}
                    className={`${adminField} h-9 w-36`}
                  >
                    {Object.entries(STATUS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.l}
                      </option>
                    ))}
                  </select>
                  <button
                    aria-label="حذف"
                    onClick={() => remove(l.id)}
                    className="grid size-9 place-items-center rounded-lg border text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <div className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <Info l="الهاتف">
                  <a
                    href={`tel:${l.phone}`}
                    dir="ltr"
                    className="inline-flex items-center gap-1 font-bold"
                  >
                    <Phone className="size-3" />
                    {l.phone}
                  </a>
                </Info>
                {l.whatsapp && (
                  <Info l="واتساب">
                    <a
                      href={`https://wa.me/${l.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="inline-flex items-center gap-1 font-bold text-success"
                    >
                      <MessageCircle className="size-3" />
                      {l.whatsapp}
                    </a>
                  </Info>
                )}
                {l.website_type && <Info l="نوع الموقع">{l.website_type}</Info>}
                {l.budget && <Info l="الميزانية">{l.budget}</Info>}
                {l.preferred_contact_time && (
                  <Info l="وقت التواصل">{l.preferred_contact_time}</Info>
                )}
                {l.project && (
                  <Info l="المشروع المعجب به">{(l.project as { title: string }).title}</Info>
                )}
              </div>
              {l.message && (
                <p className="mt-4 rounded-xl bg-secondary p-3 text-sm leading-relaxed whitespace-pre-line">
                  {l.message}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Info({ l, children }: { l: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="text-muted-foreground">{l}: </span>
      {children}
    </div>
  );
}
