import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type Slide = { id: string; image_url: string; title: string | null; link_url: string | null };

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;

  useEffect(() => {
    if (n < 2 || paused) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 5000);
    return () => clearInterval(t);
  }, [n, paused]);

  useEffect(() => {
    if (i >= n) setI(0);
  }, [i, n]);

  return (
    <div
      className="relative min-h-72 overflow-hidden sm:min-h-96 lg:min-h-[30rem]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((s, idx) => {
        const img = (
          <img
            src={s.image_url}
            alt={s.title ?? ""}
            className="size-full object-contain p-3 sm:p-5"
            loading={idx === 0 ? "eager" : "lazy"}
          />
        );
        return (
          <div
            key={s.id}
            className={`absolute inset-0 transition-all duration-700 ease-out motion-reduce:transition-none ${idx === i ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-2 scale-[0.98] opacity-0"}`}
          >
            {s.link_url ? (
              <a href={s.link_url} className="block size-full">
                {img}
              </a>
            ) : (
              img
            )}
            {s.title && (
              <p className="pointer-events-none absolute right-1/2 bottom-3 translate-x-1/2 rounded-full border border-border bg-background/90 px-4 py-2 text-center text-sm font-bold shadow-card backdrop-blur md:text-base">
                {s.title}
              </p>
            )}
          </div>
        );
      })}
      {n > 1 && (
        <>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="السابق"
            onClick={() => setI((i - 1 + n) % n)}
            className="absolute top-1/2 right-2 size-11 -translate-y-1/2 rounded-full bg-background/90 shadow-card backdrop-blur sm:right-4"
          >
            <ChevronRight />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="التالي"
            onClick={() => setI((i + 1) % n)}
            className="absolute top-1/2 left-2 size-11 -translate-y-1/2 rounded-full bg-background/90 shadow-card backdrop-blur sm:left-4"
          >
            <ChevronLeft />
          </Button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((s, idx) => (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                key={s.id}
                aria-label={`صورة ${idx + 1}`}
                onClick={() => setI(idx)}
                className="size-6 rounded-full p-0"
              >
                <span
                  className={`h-2 rounded-full transition-all ${idx === i ? "w-5 bg-primary" : "w-2 bg-muted-foreground/40"}`}
                />
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
