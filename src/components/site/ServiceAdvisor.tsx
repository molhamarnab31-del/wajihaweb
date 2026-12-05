import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { suggestService } from "@/lib/advisor.functions";

type Result =
  | { ok: true; summary: string; items: { slug: string; reason: string; title: string }[] }
  | { ok: false; error: string };

export function ServiceAdvisor() {
  const run = useServerFn(suggestService);
  const [need, setNeed] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<Result | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (need.trim().length < 10 || loading) return;
    setLoading(true);
    setRes(null);
    try {
      setRes(await run({ data: { need } }));
    } catch {
      setRes({ ok: false, error: "تعذر الحصول على اقتراح الآن، حاول لاحقًا." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="advisor-title" className="container-x mt-14">
      <div className="rounded-[2rem] border border-border bg-card p-6 md:p-10">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Wand2 className="size-5" />
          </span>
          <div>
            <h2 id="advisor-title" className="text-2xl font-bold md:text-3xl">
              لست متأكدًا من الخدمة المناسبة؟
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              صِف مشروعك أو احتياجك، ويقترح لك مساعدنا الذكي الخدمة الأنسب.
            </p>
          </div>
        </div>
        <form onSubmit={submit} className="mt-6 grid gap-3">
          <textarea
            value={need}
            onChange={(e) => setNeed(e.target.value)}
            rows={4}
            maxLength={1500}
            placeholder="مثال: عندي مطعم وأريد أن يطلب الزبائن أونلاين ويحجزوا طاولات..."
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary"
          />
          <Button
            type="submit"
            variant="hero"
            size="xl"
            disabled={loading || need.trim().length < 10}
            className="w-full sm:w-fit"
          >
            {loading && <Loader2 className="animate-spin" />} اقترح لي الخدمة
          </Button>
        </form>
        {res && !res.ok && <p className="mt-5 text-sm text-destructive">{res.error}</p>}
        {res?.ok && (
          <div className="mt-6 animate-rise">
            {res.summary && (
              <p className="text-sm leading-relaxed text-muted-foreground">{res.summary}</p>
            )}
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {res.items.map((i) => (
                <Link
                  key={i.slug}
                  to="/services/$slug"
                  params={{ slug: i.slug }}
                  className="group rounded-2xl border border-border bg-background p-5 transition-colors hover:border-primary"
                >
                  <p className="font-display font-bold">{i.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{i.reason}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    التفاصيل{" "}
                    <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
