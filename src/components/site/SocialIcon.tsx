import {
  Facebook,
  Instagram,
  Youtube,
  Send,
  Linkedin,
  Twitter,
  Github,
  Globe,
  Mail,
  Phone,
} from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import type { ComponentType } from "react";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.2V2h-3.4v13.6a2.9 2.9 0 1 1-2-2.7V9.4a6.3 6.3 0 1 0 5.4 6.2V8.7a8.2 8.2 0 0 0 3.8 1.2V6.7Z" />
    </svg>
  );
}

type Icon = ComponentType<{ className?: string }>;

export type SocialMeta = {
  icon: Icon;
  label: string;
  /** Brand color class for light backgrounds. */
  color: string;
  /** Brand color class for dark backgrounds (footer). */
  darkColor: string;
};

/** Picks an icon, label and brand color from the platform name or URL, so new platforms work automatically. */
export function socialMeta(platform: string, url = ""): SocialMeta {
  const k = `${platform} ${url}`.toLowerCase();
  if (/whats|wa\.me|واتس/.test(k))
    return {
      icon: WhatsAppIcon,
      label: "WhatsApp",
      color: "text-[#25D366]",
      darkColor: "text-[#25D366]",
    };
  if (/face|fb\.|فيس/.test(k))
    return {
      icon: Facebook,
      label: "Facebook",
      color: "text-facebook",
      darkColor: "text-facebook",
    };
  if (/insta|انست/.test(k))
    return {
      icon: Instagram,
      label: "Instagram",
      color: "text-instagram",
      darkColor: "text-instagram",
    };
  if (/tiktok|تيك/.test(k))
    return {
      icon: TikTokIcon,
      label: "TikTok",
      color: "text-foreground",
      darkColor: "text-ink-foreground",
    };
  if (/youtu|يوتي/.test(k))
    return { icon: Youtube, label: "YouTube", color: "text-youtube", darkColor: "text-youtube" };
  if (/telegram|t\.me|تلي/.test(k))
    return { icon: Send, label: "Telegram", color: "text-telegram", darkColor: "text-telegram" };
  if (/linkedin|لينك/.test(k))
    return {
      icon: Linkedin,
      label: "LinkedIn",
      color: "text-linkedin",
      darkColor: "text-linkedin",
    };
  if (/twitter|x\.com|تويتر/.test(k))
    return {
      icon: Twitter,
      label: "X",
      color: "text-foreground",
      darkColor: "text-ink-foreground",
    };
  if (/github/.test(k))
    return {
      icon: Github,
      label: "GitHub",
      color: "text-foreground",
      darkColor: "text-ink-foreground",
    };
  if (/mail/.test(k))
    return { icon: Mail, label: "Email", color: "text-primary", darkColor: "text-primary" };
  if (/tel:|phone/.test(k))
    return { icon: Phone, label: "Phone", color: "text-primary", darkColor: "text-primary" };
  return {
    icon: Globe,
    label: platform,
    color: "text-muted-foreground",
    darkColor: "text-ink-foreground/70",
  };
}
