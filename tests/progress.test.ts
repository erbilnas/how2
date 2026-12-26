import { describe, expect, test } from "bun:test";
import { getGuide } from "../data/guides";
import {
  completedStepCount,
  formatPercentTr,
  formatRemainingTime,
  guideStepProgress,
  isChecklistComplete,
  progressPercent,
  remainingMinutes,
  remainingMinutesPartial,
} from "../lib/progress";

describe("progress helpers", () => {
  test("percent rounds completed checklist items", () => {
    expect(progressPercent(0, 43)).toBe(0);
    expect(progressPercent(14, 43)).toBe(33);
    expect(progressPercent(43, 43)).toBe(100);
    expect(progressPercent(1, 0)).toBe(0);
  });

  test("Turkish percent label puts the sign first", () => {
    expect(formatPercentTr(33)).toBe("%33");
    expect(formatPercentTr(0)).toBe("%0");
    expect(formatPercentTr(100)).toBe("%100");
  });

  test("remaining time sums unfinished step estimates", () => {
    expect(
      remainingMinutes([
        { estimatedMinutes: 10, complete: true },
        { estimatedMinutes: 15, complete: false },
        { estimatedMinutes: 8, complete: false },
      ]),
    ).toBe(23);
    expect(remainingMinutes([{ estimatedMinutes: 10, complete: true }])).toBe(0);
  });

  test("partial remaining time drops as checklist items complete", () => {
    expect(
      remainingMinutesPartial([
        { estimatedMinutes: 10, complete: false, done: 1, total: 2 },
        { estimatedMinutes: 8, complete: false, done: 0, total: 4 },
      ]),
    ).toBe(13);
    expect(
      remainingMinutesPartial([
        { estimatedMinutes: 10, complete: true, done: 2, total: 2 },
      ]),
    ).toBe(0);
    expect(
      remainingMinutesPartial([
        { estimatedMinutes: 1, complete: false, done: 3, total: 4 },
      ]),
    ).toBe(1);
  });

  test("remaining time labels stay dash-free", () => {
    expect(formatRemainingTime(0)).toBe("Bitti");
    expect(formatRemainingTime(42)).toBe("yaklaşık 42 dk");
    expect(formatRemainingTime(60)).toBe("yaklaşık 1 sa");
    expect(formatRemainingTime(75)).toBe("yaklaşık 1 sa 15 dk");
  });

  test("jellyfin steps report remaining minutes from guide data", () => {
    const guide = getGuide("jellyfin-nzb");
    expect(guide).toBeDefined();
    if (!guide) return;
    const empty = guideStepProgress(guide, "seedbox", {});
    expect(empty.length).toBeGreaterThan(0);
    expect(completedStepCount(empty)).toBe(0);
    const totalMinutes = remainingMinutes(empty);
    expect(totalMinutes).toBeGreaterThan(0);

    const first = empty[0];
    expect(first).toBeDefined();
    if (!first) return;
    const items = guide.sections
      .find((section) => section.id === first.id)
      ?.blocks.flatMap((block) => (block.type === "checklist" ? block.items : []))
      .filter((item) => !item.pathIds || item.pathIds.includes("seedbox"));
    expect(items?.length).toBe(first.total);
    const checked = Object.fromEntries((items ?? []).map((item) => [item.id, true]));
    expect(isChecklistComplete(items ?? [], checked)).toBe(true);
    const after = guideStepProgress(guide, "seedbox", checked);
    expect(after[0]?.complete).toBe(true);
    expect(remainingMinutes(after)).toBe(totalMinutes - (first.estimatedMinutes ?? 0));
  });

  test("teslamate and home assistant steps report remaining minutes", () => {
    for (const slug of ["teslamate", "home-assistant"] as const) {
      const guide = getGuide(slug);
      expect(guide).toBeDefined();
      if (!guide) continue;
      const empty = guideStepProgress(guide, guide.defaultPathId, {});
      expect(empty.length).toBe(8);
      expect(remainingMinutes(empty)).toBeGreaterThan(0);
    }
  });
});
