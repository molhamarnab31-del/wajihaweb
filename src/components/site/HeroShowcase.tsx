import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const IMAGE_MS = 3000;
const VIDEO_FALLBACK_MS = 11_000;
const DESKTOP_VIDEO = "/hero/hero-desktop.mp4";

type Slide =
  | { kind: "video"; src: string; poster: string; posterSm: string; label: string }
  | { kind: "image"; src: string; smSrc: string; alt: string; label: string };

const SLIDES: Slide[] = [
  {
    kind: "video",
    src: "/hero/hero.mp4",
    poster: "/hero/slide-1.webp",
    posterSm: "/hero/slide-1-sm.webp",
    label: "فيديو: تطوير المواقع والمتاجر الإلكترونية",
  },
  {
    kind: "image",
    src: "/hero/slide-1.webp",
    smSrc: "/hero/slide-1-sm.webp",
    alt: "نصمّم مواقع يفتخر أصحابها بإرسال رابطها",
    label: "تصميم مواقع",
  },
  {
    kind: "image",
    src: "/hero/slide-2.webp",
    smSrc: "/hero/slide-2-sm.webp",
    alt: "تصدّر نتائج البحث واجعل موقعك خيارهم الأول",
    label: "تحسين نتائج البحث",
  },
  {
    kind: "image",
    src: "/hero/slide-3.webp",
    smSrc: "/hero/slide-3-sm.webp",
    alt: "تطبيقات هواتف ذكية تواكب طموحك",
    label: "تصميم تطبيقات",
  },
  {
    kind: "image",
    src: "/hero/slide-4.webp",
    smSrc: "/hero/slide-4-sm.webp",
    alt: "ضع نشاطك التجاري على الخارطة",
    label: "عمل نشاط تجاري",
  },
  {
    kind: "image",
    src: "/hero/slide-5.webp",
    smSrc: "/hero/slide-5-sm.webp",
    alt: "أتمت أعمالك وتواصل مع عملائك على مدار الساعة",
    label: "عمل بوتات",
  },
];

export function HeroShowcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageHidden, setPageHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const startX = useRef<number | null>(null);
  const count = SLIDES.length;

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // فيديو أعلى دقة لسطح المكتب، والنسخة الخفيفة للهاتف
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // لا نركّب الفيديو إلا بعد معرفة مقاس الشاشة (يتجنب تحميل نسخة الهاتف على الديسكتوب)
  useEffect(() => setMounted(true), []);

  // تأجيل تحميل الفيديو (2MB) حتى ينتهي تحميل الصفحة كاملًا، فلا يزاحم صورة الهيرو
  // (عنصر LCP) ولا ملفات الخطوط. المهلة الاحتياطية تضمن تشغيله دائمًا.
  useEffect(() => {
    let started = false;
    let timer: number | undefined;

    const start = () => {
      if (started) return;
      started = true;
      timer = window.setTimeout(() => setVideoReady(true), 3500);
    };

    if (document.readyState === "complete") {
      start();
    } else {
      window.addEventListener("load", start, { once: true });
      timer = window.setTimeout(start, 4000);
    }

    return () => {
      window.removeEventListener("load", start);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setPageHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // الصور: كل صورة ثانيتان ثم التالية
  useEffect(() => {
    if (reduced || paused || !inView || pageHidden || index === 0) return;
    const timer = window.setTimeout(() => go(index + 1), IMAGE_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, inView, pageHidden, reduced, go]);

  // الفيديو: يعمل تلقائيًا ثم ينتقل لأول صورة عند انتهائه
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reduced || paused || !inView || pageHidden) {
      video.pause();
      return;
    }
    void video.play().catch(() => {});
    const known = Number.isFinite(video.duration) && video.duration > 0;
    const remaining = known
      ? Math.max(1500, (video.duration - video.currentTime) * 1000 + 600)
      : VIDEO_FALLBACK_MS;
    const timer = window.setTimeout(() => go(1), remaining);
    return () => window.clearTimeout(timer);
  }, [index, paused, inView, pageHidden, reduced, desktop, mounted, videoReady, go]);

  return (
    <section className="hp-show" aria-roledescription="عرض شرائح" aria-label="أعمال واجهة">
      <div
        ref={stageRef}
        className="hp-show-stage"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onPointerDown={(e) => {
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const from = startX.current;
          startX.current = null;
          if (from === null) return;
          const delta = e.clientX - from;
          if (Math.abs(delta) > 40) go(index + (delta < 0 ? 1 : -1));
        }}
      >
        {SLIDES.map((slide, i) => {
          const isCurrent = i === index;
          const isNext = index > 0 && i === (index + 1) % count;
          const shouldLoadImage = isCurrent || isNext;
          return (
            <div key={slide.src} className="hp-show-slide" data-active={isCurrent}>
              {slide.kind === "video" ? (
                <>
                  <img
                    src={slide.posterSm}
                    srcSet={`${slide.posterSm} 760w, ${slide.poster} 1200w`}
                    sizes="(max-width: 768px) 100vw, 1200px"
                    alt="تصميم وتطوير مواقع ومتاجر إلكترونية احترافية في الإمارات والوطن العربي — واجهة"
                    width={1200}
                    height={670}
                    fetchPriority="high"
                    decoding="sync"
                    draggable={false}
                  />
                  {isCurrent && mounted && videoReady ? (
                    <video
                      key={desktop ? "desktop" : "mobile"}
                      ref={videoRef}
                      src={desktop ? DESKTOP_VIDEO : slide.src}
                      poster={desktop ? slide.poster : slide.posterSm}
                      muted
                      playsInline
                      autoPlay
                      preload="auto"
                      aria-label={slide.label}
                      className="absolute inset-0"
                      onEnded={() => go(1)}
                      onError={() => go(1)}
                    />
                  ) : null}
                </>
              ) : shouldLoadImage ? (
                <img
                  src={slide.smSrc}
                  srcSet={`${slide.smSrc} 760w, ${slide.src} 1200w`}
                  sizes="(max-width: 768px) 100vw, 1200px"
                  alt={slide.alt}
                  width={1200}
                  height={670}
                  loading={isCurrent ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                />
              ) : null}
            </div>
          );
        })}

        <button
          type="button"
          className="hp-show-nav hp-show-prev"
          aria-label="الشريحة السابقة"
          onClick={() => go(index - 1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
        <button
          type="button"
          className="hp-show-nav hp-show-next"
          aria-label="الشريحة التالية"
          onClick={() => go(index + 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>

        <div className="hp-show-dots">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.label}
              type="button"
              aria-label={slide.label}
              aria-current={i === index}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
