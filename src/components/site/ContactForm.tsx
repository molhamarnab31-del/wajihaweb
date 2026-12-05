import { useState } from "react";
import { z } from "zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/lib/services-data";

const schema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(100),
  email: z.string().trim().email("البريد الإلكتروني غير صحيح").max(255),
  phone: z
    .string()
    .trim()
    .min(6, "رقم الهاتف غير صحيح")
    .max(30)
    .regex(/^[+\d\s()-]+$/, "رقم الهاتف غير صحيح"),
  service: z.string().trim().max(100).optional(),
  message: z.string().trim().min(5, "اكتب رسالتك").max(2000),
});

const field =
  "h-12 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10";

export function ContactForm({ defaultService }: { defaultService?: string } = {}) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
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
      website_type: d.service || null,
      message: `البريد: ${d.email}\n\n${d.message}`,
    });
    setLoading(false);
    if (error) return setErrors({ form: "تعذر إرسال الرسالة، حاول مرة أخرى." });
    setDone(true);
  }

  if (done) {
    return (
      <div className="flex flex-col items-center py-16 text-center animate-rise">
        <CheckCircle2 className="size-14 text-success" />
        <p className="mt-4 text-xl font-bold">تم إرسال رسالتك بنجاح، سنتواصل معك قريبًا.</p>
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
        <label className="mb-1.5 block text-sm font-bold">البريد الإلكتروني *</label>
        <input
          name="email"
          type="email"
          dir="ltr"
          className={`${field} text-right`}
          maxLength={255}
        />
        <Err k="email" />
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
        <label className="mb-1.5 block text-sm font-bold">الخدمة المطلوبة</label>
        <select name="service" className={field} defaultValue={defaultService ?? ""}>
          <option value="">اختر الخدمة...</option>
          {defaultService && !SERVICES.some((s) => s.title === defaultService) && (
            <option>{defaultService}</option>
          )}
          {SERVICES.map((s) => (
            <option key={s.id}>{s.title}</option>
          ))}
          <option>أخرى</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-sm font-bold">الرسالة *</label>
        <textarea
          name="message"
          rows={5}
          defaultValue={
            defaultService ? `أرغب في الحصول على عرض سعر لخدمة «${defaultService}».` : undefined
          }
          maxLength={2000}
          className={`${field} h-auto py-3`}
        />
        <Err k="message" />
      </div>
      {errors.form && <p className="text-sm text-destructive sm:col-span-2">{errors.form}</p>}
      <Button type="submit" variant="hero" size="xl" disabled={loading} className="sm:col-span-2">
        {loading ? <Loader2 className="animate-spin" /> : <Send />} إرسال الرسالة
      </Button>
    </form>
  );
}
