import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export function Lightbox({
  images,
  index,
  onClose,
  onIndex,
}: {
  images: string[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  useEffect(() => {
    if (index === null) return;
    const n = images.length;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // RTL: left arrow = next
      if (e.key === "ArrowLeft") onIndex((index + 1) % n);
      if (e.key === "ArrowRight") onIndex((index - 1 + n) % n);
    };
    document.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [index, images.length, onClose, onIndex]);

  if (index === null) return null;
  const n = images.length;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 animate-in fade-in"
      onClick={onClose}
    >
      <button
        aria-label="إغلاق"
        className="absolute top-4 left-4 grid size-11 place-items-center rounded-full bg-ink-foreground/10 text-ink-foreground"
        onClick={onClose}
      >
        <X />
      </button>
      <span className="absolute top-6 right-6 text-sm text-ink-foreground/70">
        {index + 1} / {n}
      </span>
      {n > 1 && (
        <>
          <button
            aria-label="السابق"
            className="absolute right-3 grid size-11 place-items-center rounded-full bg-ink-foreground/10 text-ink-foreground md:right-8"
            onClick={(e) => {
              e.stopPropagation();
              onIndex((index - 1 + n) % n);
            }}
          >
            <ChevronRight />
          </button>
          <button
            aria-label="التالي"
            className="absolute left-3 grid size-11 place-items-center rounded-full bg-ink-foreground/10 text-ink-foreground md:left-8"
            onClick={(e) => {
              e.stopPropagation();
              onIndex((index + 1) % n);
            }}
          >
            <ChevronLeft />
          </button>
        </>
      )}
      <img
        src={images[index]}
        alt=""
        className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
