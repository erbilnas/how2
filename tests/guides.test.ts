import { describe, expect, test } from "bun:test";
import { getGuide, guides, listGuideSlugs, upcomingGuides } from "../data/guides";
import { collectGuideText, visibleChecklistItems } from "../lib/guides";
import { guideStepProgress, remainingMinutes } from "../lib/progress";

function checklistIds(guideSlug: string, pathId: string): string[] {
  const guide = getGuide(guideSlug);
  if (!guide) return [];
  return visibleChecklistItems(guide, pathId).map((item) => item.id);
}

function uniqueIds(ids: string[]): boolean {
  return new Set(ids).size === ids.length;
}

describe("guide registry", () => {
  test("three live guides are registered with required fields", () => {
    expect(listGuideSlugs()).toEqual([
      "jellyfin-nzb",
      "teslamate",
      "home-assistant",
    ]);
    expect(guides).toHaveLength(3);

    const jellyfin = getGuide("jellyfin-nzb");
    expect(jellyfin?.title).toBe("Jellyfin + NZB Kurulum Rehberi");
    expect(jellyfin?.paths).toHaveLength(2);
    expect(jellyfin?.calculator?.defaultUsdTry).toBe(51.55);

    const teslamate = getGuide("teslamate");
    expect(teslamate?.title).toBe("TeslaMate Kurulum Rehberi");
    expect(teslamate?.summary).toBe(
      "Tesla'nın sürüş, şarj, tüketim ve pil sağlığı verilerini kendi kontrolünde tutup görsel grafiklerle izlemek için sıfırdan kurulum rehberi.",
    );
    expect(teslamate?.paths.map((path) => path.id)).toEqual(["vps", "home"]);

    const homeAssistant = getGuide("home-assistant");
    expect(homeAssistant?.title).toBe("Home Assistant Kurulum Rehberi");
    expect(homeAssistant?.summary).toBe(
      "Evindeki ışıkları, prizleri, sensörleri ve iklimlendirmeyi tek uygulamada toplayıp buluta bağımlı kalmadan otomatikleştirmek için sıfırdan kurulum rehberi.",
    );
    expect(homeAssistant?.paths.map((path) => path.id)).toEqual(["haos", "docker"]);
  });

  test("unknown slug is not registered", () => {
    expect(getGuide("missing-guide")).toBeUndefined();
  });

  test("only self-hosted-ai stays upcoming and is not a live route", () => {
    expect(upcomingGuides.map((item) => item.slug)).toEqual(["self-hosted-ai"]);
    for (const item of upcomingGuides) {
      expect(getGuide(item.slug)).toBeUndefined();
    }
  });

  test("checklist counts match the public jellyfin guide", () => {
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

  test("teslamate and home-assistant checklists stay unique and complete", () => {
    const teslamateVps = checklistIds("teslamate", "vps");
    const teslamateHome = checklistIds("teslamate", "home");
    const haos = checklistIds("home-assistant", "haos");
    const docker = checklistIds("home-assistant", "docker");

    expect(uniqueIds(teslamateVps)).toBe(true);
    expect(uniqueIds(teslamateHome)).toBe(true);
    expect(uniqueIds(haos)).toBe(true);
    expect(uniqueIds(docker)).toBe(true);
    expect(teslamateVps.length).toBeGreaterThan(20);
    expect(teslamateHome.length).toBeGreaterThan(20);
    expect(haos.length).toBeGreaterThan(20);
    expect(docker.length).toBeGreaterThan(20);
    expect(teslamateVps).toContain("tm-s0-1");
    expect(teslamateVps).toContain("tm-s7-4");
    expect(haos).toContain("ha-s0-1");
    expect(haos).toContain("ha-s7-4");
    expect(teslamateVps).toContain("tm-s0-5");
    expect(teslamateHome).toContain("tm-s0-4");
    expect(haos).toContain("ha-s1-1");
    expect(docker).toContain("ha-s1-5");
  });

  test("every live guide step has icon, estimate, tip, and why", () => {
    for (const guide of guides) {
      const steps = guide.sections.filter((section) => section.stepNumber != null);
      expect(steps.length).toBeGreaterThan(0);
      for (const step of steps) {
        expect(step.icon).toBeTruthy();
        expect(step.estimatedMinutes).toBeGreaterThan(0);
        expect(step.tip).toBeTruthy();
        expect(step.why).toBeTruthy();
        const items = step.blocks.flatMap((block) =>
          block.type === "checklist" ? block.items : [],
        );
        expect(items.length).toBeGreaterThan(0);
      }
    }
  });

  test("progress calculation works for all three live guides", () => {
    for (const guide of guides) {
      const pathId = guide.defaultPathId;
      const empty = guideStepProgress(guide, pathId, {});
      expect(empty.length).toBeGreaterThan(0);
      expect(remainingMinutes(empty)).toBeGreaterThan(0);
      const first = empty[0];
      expect(first).toBeDefined();
      if (!first) continue;
      const items = visibleChecklistItems(guide, pathId).filter((item) =>
        guide.sections
          .find((section) => section.id === first.id)
          ?.blocks.some(
            (block) =>
              block.type === "checklist" &&
              block.items.some((entry) => entry.id === item.id),
          ),
      );
      const checked = Object.fromEntries(items.map((item) => [item.id, true]));
      const after = guideStepProgress(guide, pathId, checked);
      expect(after[0]?.complete).toBe(true);
      expect(remainingMinutes(after)).toBe(
        remainingMinutes(empty) - (first.estimatedMinutes ?? 0),
      );
    }
  });
});
