import { useState } from "react";
import { ExternalLink, Image as ImageIcon, Monitor, RotateCw, Smartphone } from "lucide-react";

type Mode = "desktop" | "mobile" | "image";

export function LiveDevicePreview({
  url,
  title,
  coverImage,
  canEmbed = true,
}: {
  url: string;
  title: string;
  coverImage?: string | null;
  canEmbed?: boolean;
}) {
  const [mode, setMode] = useState<Mode>("desktop");
  const [frameKey, setFrameKey] = useState(0);
  const displayUrl = url.startsWith("/")
    ? `wajihaweb.com${url.replace(/\/index\.html$/, "")}`
    : url.replace(/^https?:\/\//, "").replace(/\/+$/, "");

  return (
    <section className="container-x mt-10" aria-label="معاينة حية للموقع">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="وضع معاينة المشروع"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-border bg-card p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "desktop"}
            onClick={() => setMode("desktop")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
              mode === "desktop"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Monitor className="size-4" /> معاينة كمبيوتر
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "mobile"}
            onClick={() => setMode("mobile")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
              mode === "mobile"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Smartphone className="size-4" /> معاينة هاتف
          </button>
          {coverImage && (
            <button
              type="button"
              role="tab"
              aria-selected={mode === "image"}
              onClick={() => setMode("image")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                mode === "image"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ImageIcon className="size-4" /> صورة الغلاف
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {mode !== "image" && (
            <button
              type="button"
              onClick={() => setFrameKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              title="إعادة تحميل المعاينة"
            >
              <RotateCw className="size-3.5" /> تحديث
            </button>
          )}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            فتح في نافذة جديدة <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>

      {mode === "desktop" && (
        <div className="overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#0b1019] shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-4 py-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-3 rounded-full bg-[#ff5f56]/85" />
              <span className="size-3 rounded-full bg-[#ffbd2e]/85" />
              <span className="size-3 rounded-full bg-[#27c93f]/85" />
            </div>
            <div
              dir="ltr"
              className="max-w-[65%] truncate rounded-full border border-white/10 bg-black/30 px-4 py-1 font-mono text-xs text-white/65"
            >
              https://{displayUrl}
            </div>
            <span className="hidden font-mono text-[11px] font-semibold text-[#8cb6ff] sm:inline">
              LIVE DESKTOP
            </span>
          </div>
          {canEmbed ? (
            <iframe
              key={`desktop-${frameKey}`}
              src={url}
              title={`معاينة كمبيوتر لمشروع ${title}`}
              className="h-[680px] w-full bg-white"
              loading="lazy"
            />
          ) : (
            <div className="relative bg-[#0f141e]">
              {coverImage && (
                <img
                  src={coverImage}
                  alt={title}
                  className="max-h-[680px] w-full object-cover object-top"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-t from-[#0b1019] via-[#0b1019]/90 to-transparent px-6 pt-16 pb-6">
                <p className="text-sm text-white/85">
                  هذا الموقع محمي بإعدادات أمان تمنع العرض داخل إطار خارجي — افتحه مباشرة لتجربته كاملًا.
                </p>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  افتح الموقع الحي الآن <ExternalLink className="size-4" />
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {mode === "mobile" && (
        <div className="flex flex-col items-center justify-center rounded-[2rem] border border-border bg-card/60 px-4 py-10 shadow-card">
          <div className="w-full max-w-[396px] rounded-[3.1rem] border-[7px] border-[#1f293d] bg-[#0a0f18] p-2.5 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)] ring-1 ring-white/15">
            {/* Dynamic Island */}
            <div className="mx-auto mb-2 flex h-6 w-28 items-center justify-center rounded-full bg-black">
              <span className="size-2 rounded-full bg-[#1a2438]" />
            </div>
            <div className="overflow-hidden rounded-[2.25rem] border border-white/10 bg-[#0f141e]">
              {canEmbed ? (
                <iframe
                  key={`mobile-${frameKey}`}
                  src={url}
                  title={`معاينة هاتف لمشروع ${title}`}
                  className="h-[720px] w-full bg-white"
                  loading="lazy"
                />
              ) : (
                <div className="relative flex h-[640px] flex-col justify-between bg-[#0f141e]">
                  {coverImage && (
                    <img
                      src={coverImage}
                      alt={title}
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1019] via-[#0b1019]/95 to-transparent p-5 text-center">
                    <p className="text-xs leading-relaxed text-white/80">
                      الموقع محمي ضد التضمين الخارجي — اضغط بالأسفل لفتحه وتجربته مباشرة.
                    </p>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground"
                    >
                      افتح الموقع الحي <ExternalLink className="size-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>
            {/* Home indicator */}
            <div className="mx-auto mt-2.5 h-1 w-28 rounded-full bg-white/25" />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            يمكنك التمرير والتفاعل مع الموقع مباشرة داخل إطار الهاتف
          </p>
        </div>
      )}

      {mode === "image" && coverImage && (
        <div className="overflow-hidden rounded-[2rem] border border-border bg-muted shadow-card">
          <img
            src={coverImage}
            alt={title}
            className="max-h-[720px] w-full object-cover object-top"
          />
        </div>
      )}
    </section>
  );
}
