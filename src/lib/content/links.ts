/** Outbound links and the social graph. The same in every language. */

import { PROFILE } from "./profile";

export interface SocialLink {
  readonly label: string;
  readonly handle: string;
  readonly href: string;
}

export const SOCIALS: readonly SocialLink[] = [
  { label: "YouTube", handle: "@elpideus", href: "https://youtube.com/@elpideus" },
  { label: "GitHub", handle: "elpideus", href: "https://github.com/elpideus" },
  { label: "Discord", handle: "LUMI", href: "https://discord.gg/qMaZ2dpSHP" },
  { label: "Instagram", handle: "@elpideus", href: "https://instagram.com/elpideus" },
  { label: "LinkedIn", handle: "in/elpideus", href: "https://www.linkedin.com/in/elpideus/" },
  { label: "Telegram", handle: "@elpideus", href: "https://t.me/elpideus" },
  { label: "Email", handle: PROFILE.email, href: `mailto:${PROFILE.email}` },
] as const;

export const SITE = {
  url: "https://elpideus.com",
  repository: "https://github.com/elpideus/elpideus.com",
  /** What search engines and link previews call the whole of it. */
  name: PROFILE.handle,
} as const;
