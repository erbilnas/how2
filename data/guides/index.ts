import { homeAssistantGuide } from "./home-assistant";
import { jellyfinNzbGuide } from "./jellyfin-nzb";
import { teslamateGuide } from "./teslamate";
import type { Guide, UpcomingGuide } from "./types";

export const guides: Guide[] = [
  jellyfinNzbGuide,
  teslamateGuide,
  homeAssistantGuide,
];

export const upcomingGuides: UpcomingGuide[] = [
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
