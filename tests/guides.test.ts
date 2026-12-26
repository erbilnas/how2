import { describe, expect, test } from "bun:test";
import { getGuide, guides, listGuideSlugs, upcomingGuides } from "../data/guides";
import { collectGuideText, visibleChecklistItems } from "../lib/guides";

describe("guide registry", () => {
  test("jellyfin-nzb is registered with required fields", () => {
    const guide = getGuide("jellyfin-nzb");
    expect(guide).toBeDefined();
    expect(guide?.title).toBe("Jellyfin + NZB Kurulum Rehberi");
    expect(guide?.paths).toHaveLength(2);
    expect(guide?.calculator?.defaultUsdTry).toBe(51.55);
    expect(listGuideSlugs()).toEqual(["jellyfin-nzb"]);
    expect(guides).toHaveLength(1);
  });

  test("unknown slug is not registered", () => {
    expect(getGuide("missing-guide")).toBeUndefined();
  });

  test("upcoming guides are listed without becoming live routes", () => {
    expect(upcomingGuides.map((item) => item.slug)).toEqual([
      "teslamate",
      "home-assistant",
      "self-hosted-ai",
    ]);
    for (const item of upcomingGuides) {
      expect(getGuide(item.slug)).toBeUndefined();
    }
  });

  test("checklist counts match the public guide", () => {
    const guide = getGuide("jellyfin-nzb");
    expect(guide).toBeDefined();
    if (!guide) return;
    const seedbox = visibleChecklistItems(guide, "seedbox");
    const home = visibleChecklistItems(guide, "home");
    expect(seedbox.length).toBe(47);
    expect(home.length).toBe(46);
    const text = collectGuideText(guide);
    expect(text).toContain("Adım 0: Ön hazırlık ve hesaplar");
    expect(text).toContain("Adım 8: İlk uçtan uca test ve sık sorunlar");
    expect(text).toContain("Adım 9: Trakt ile otomatik izleme günlüğü (isteğe bağlı)");
    expect(text).toContain("docker-compose.yml");
    expect(text).toContain("Tailscale");
    expect(text).toContain("Prowlarr & NZBGeek");
    expect(text).toContain("s9-1");
    expect(text).toContain("s9-4");
    expect(guide.glossary?.some((item) => item.term === "Trakt")).toBe(true);
    expect(guide.glossary?.some((item) => item.term === "Scrobble")).toBe(true);
    expect(guide.sections.find((section) => section.id === "adim-0")?.why).toBeTruthy();
    expect(guide.sections.find((section) => section.id === "adim-0")?.tip).toBeTruthy();
    expect(guide.sections.find((section) => section.id === "adim-9")?.why).toBeTruthy();
    expect(guide.sections.find((section) => section.id === "adim-9")?.tip).toBeTruthy();
    expect(guide.sections.find((section) => section.id === "adim-9")?.estimatedMinutes).toBe(5);
    expect(
      guide.sections
        .find((section) => section.id === "adim-9")
        ?.blocks.flatMap((block) => (block.type === "checklist" ? block.items : []))
        .map((item) => item.id),
    ).toEqual(["s9-1", "s9-2", "s9-3", "s9-4"]);
    const existingIds = [...seedbox, ...home].map((item) => item.id);
    for (const id of ["s0-1", "s8-1", "s8-5"]) {
      expect(existingIds).toContain(id);
    }
    expect(guide.summary).toBe(
      "Film ve dizilerini tek yerde toplayıp tüm cihazlarından reklamsız izlemek için sıfırdan kurulum rehberi.",
    );
  });
});
