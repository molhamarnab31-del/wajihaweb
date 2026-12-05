import { useState } from "react";
import { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const schema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(100),
  phone: z
    .string()
    .trim()
    .min(6, "رقم الهاتف غير صحيح")
    .max(30)
    .regex(/^[+\d\s()-]+$/, "رقم الهاتف غير صحيح"),
  whatsapp: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s()-]*$/, "رقم واتساب غير صحيح")
    .optional(),
  website_type: z.string().trim().max(100).optional(),
  budget: z.string().trim().max(100).optional(),
  message: z.string().trim().max(2000).optional(),
  project_id: z.string().uuid().optional().or(z.literal("")),
  preferred_contact_time: z.string().trim().max(100).optional(),
});

const field =
  "h-12 w-full rounded-xl border border-input bg-card px-4 text-sm outline-none transition-colors focus:border-primary";

export function LeadForm({
  projects,
  defaultProjectId,
  defaultMessage,
}: {
  projects: { id: string; title: string }[];
  defaultProjectId?: string;
  defaultMessage?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = schema.safeParse(fd);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (errs[String(i.path[0])] = i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    const d = parsed.data;
    const { error } = await supabase.from("leads").insert({
      name: d.name,
      phone: d.phone,
      whatsapp: d.whatsapp || null,
      website_type: d.website_type || null,
      budget: d.budget || null,
      message: d.message || null,
      project_id: d.project_id || null,
      preferred_contact_time: d.preferred_contact_time || null,
    });
    setLoading(false);
    if (error) {
      setErrors({ form: "تعذر إرسال الطلب، حاول مرة أخرى." });
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="flex flex-col items-center py-12 text-center animate-rise">
        <CheckCircle2 className="size-14 text-success" />
        <p className="mt-4 text-xl font-bold">تم إرسال طلبك بنجاح، سنتواصل معك قريبًا.</p>
      </div>
    );
  }

  const Err = ({ k }: { k: string }) =>
    errors[k] ? <p className="mt-1 text-xs text-destructive">{errors[k]}</p> : null;

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
      <div>
        <label className="mb-1.5 block text-sm font-bold">الاسم *</label>
        <input name="name" className={field} maxLength={100} />
        <Err k="name" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-bold">رقم الهاتف *</label>
        <input
          name="phone"
          dir="ltr"
          inputMode="tel"
          className={`${field} text-right`}
          maxLength={30}
        />
        <Err k="phone" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-bold">رقم WhatsApp</label>
        <input
          name="whatsapp"
          dir="ltr"
          inputMode="tel"
          className={`${field} text-right`}
          maxLength={30}
        />
        <Err k="whatsapp" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-bold">نوع الموقع المطلوب</label>
        <select name="website_type" className={field} defaultValue="">
          <option value="">اختر...</option>
          {[
            "متجر إلكتروني",
            "موقع شركة",
            "مطعم",
            "موقع خدمات",
            "عقارات",
            "نقل وسياحة",
            "موقع شخصي",
            "أخرى",
          ].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-bold">الميزانية التقريبية</label>
        <select name="budget" className={field} defaultValue="">
          <option value="">اختر...</option>
          {["أقل من 500$", "500$ - 1,000$", "1,000$ - 3,000$", "أكثر من 3,000$", "غير محدد"].map(
            (o) => (
              <option key={o}>{o}</option>
            ),
          )}
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-bold">وقت التواصل المفضل</label>
        <select name="preferred_contact_time" className={field} defaultValue="">
          <option value="">أي وقت</option>
          {["صباحًا", "ظهرًا", "مساءً"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-sm font-bold">المشروع الذي أعجبك</label>
        <select name="project_id" className={field} defaultValue={defaultProjectId ?? ""}>
          <option value="">لا يوجد</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-sm font-bold">تفاصيل المشروع</label>
        <textarea
          name="message"
          rows={4}
          maxLength={2000}
          defaultValue={defaultMessage}
          className={`${field} h-auto py-3`}
        />
      </div>
      {errors.form && <p className="text-sm text-destructive sm:col-span-2">{errors.form}</p>}
      <Button type="submit" variant="hero" size="xl" disabled={loading} className="sm:col-span-2">
        {loading && <Loader2 className="animate-spin" />} إرسال الطلب
      </Button>
    </form>
  );
}
