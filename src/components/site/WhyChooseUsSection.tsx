import { Gem, Headset, MonitorSmartphone, Rocket, Ruler, Zap } from "lucide-react";

const REASONS = [
  {
    icon: Ruler,
    title: "تصميم مخصص حسب احتياجك",
    description: "نبدأ من هدفك وجمهورك، فلا تحصل على قالب جاهز بل واجهة تشبه مشروعك.",
  },
  {
    icon: MonitorSmartphone,
    title: "متوافق مع جميع الأجهزة",
    description: "الهاتف والتابلت والكمبيوتر، تجربة مريحة وواضحة لزوارك أينما كانوا.",
  },
  {
    icon: Zap,
    title: "أداء وسرعة عالية",
    description: "موقع خفيف يفتح بسرعة، ويحافظ على تجربة سلسة مع مرور الوقت.",
  },
  {
    icon: Gem,
    title: "تصميم عصري واحترافي",
    description: "تناسق في الألوان والخطوط والمساحات يترك انطباعًا يليق بمشروعك.",
  },
  {
    icon: Headset,
    title: "دعم وتطوير مستمر",
    description: "بعد التسليم نبقى معك: تعديلات، تحسينات، ومساندة عند الحاجة.",
  },
  {
    icon: Rocket,
    title: "حلول قابلة للتوسع",
    description: "نجهّز الموقع منذ البداية ليستقبل صفحات ومنتجات ومزايا جديدة لاحقًا.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="container-x pt-16 md:pt-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5 md:mb-9">
        <div>
          <p className="text-sm font-bold text-primary">لماذا نحن</p>
          <h2 className="mt-2 text-3xl font-bold md:text-5xl">لماذا تختارنا؟</h2>
        </div>
        <p className="max-w-md text-base leading-[1.75] text-muted-foreground">
          أسباب عملية تجعل العمل معنا واضحًا من أول يوم، وتخدم موقعك بعد التسليم أيضًا.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REASONS.map((r, i) => (
          <div
            key={r.title}
            className="group relative overflow-hidden rounded-lg border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card sm:p-7"
          >
            <span
              className="absolute top-5 end-6 font-mono text-sm font-bold text-muted-foreground/40 tabular-nums transition-colors duration-300 group-hover:text-primary/60 sm:top-6"
              aria-hidden="true"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="grid size-12 place-items-center rounded-lg bg-accent text-accent-foreground transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
              <r.icon className="size-6" strokeWidth={1.7} />
            </span>
            <h3 className="mt-6 text-lg font-bold">{r.title}</h3>
            <p className="mt-3 text-sm leading-[1.75] text-muted-foreground">{r.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
