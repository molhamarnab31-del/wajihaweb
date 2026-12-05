/**
 * Canonical origin for the public site.
 *
 * Every canonical link, Open Graph URL, the sitemap and robots.txt derive from
 * this value, so moving to a custom domain only needs `VITE_SITE_URL` set in the
 * environment instead of editing a dozen route files.
 */
export const SITE_URL =
  (import.meta.env["VITE_SITE_URL"] as string | undefined)?.replace(/\/+$/, "") ||
  "https://wajihaweb.com";

/** Builds an absolute URL for a path that starts with `/`. */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
