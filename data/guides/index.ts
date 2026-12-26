import { jellyfinNzbGuide } from "./jellyfin-nzb";
import type { Guide, UpcomingGuide } from "./types";

export const guides: Guide[] = [jellyfinNzbGuide];

export const upcomingGuides: UpcomingGuide[] = [
  {
    slug: "teslamate",
    title: "TeslaMate",
    summary: "Tesla verilerini kendi sunucunuzda tutmak için planlanan rehber.",
  },
  {
    slug: "home-assistant",
    title: "Home Assistant",
    summary: "Ev otomasyonunu kendi cihazınızda toplamak için planlanan rehber.",
  },
  {
    slug: "self-hosted-ai",
    title: "Self-Hosted AI",
    summary: "Yerel yapay zeka araçlarını evde çalıştırmak için planlanan rehber.",
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((guide) => guide.slug === slug);
}

export function listGuideSlugs(): string[] {
  return guides.map((guide) => guide.slug);
}
