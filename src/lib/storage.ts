import { supabase } from "@/integrations/supabase/client";

const BUCKET = "project-images";
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

/** Uploads an image (admin only via storage RLS) and returns a long-lived signed URL. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("الملف ليس صورة");
  if (file.size > 10 * 1024 * 1024) throw new Error("حجم الصورة أكبر من 10MB");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
  });
  if (error) throw error;
  const { data, error: e2 } = await supabase.storage.from(BUCKET).createSignedUrl(path, TEN_YEARS);
  if (e2 || !data) throw e2 ?? new Error("تعذر إنشاء رابط الصورة");
  return data.signedUrl;
}

export function pathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/\/object\/(?:sign|public)\/project-images\/([^?]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

export async function removeImages(urls: (string | null | undefined)[]) {
  const paths = urls.map(pathFromUrl).filter((p): p is string => !!p);
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
}
