import { describe, expect, test } from "bun:test";
import { clampPopoverLeft, popoverFitsViewport } from "../lib/popover";

describe("popover clamp", () => {
  test("centers the popover when there is room", () => {
    expect(
      clampPopoverLeft({
        anchorLeft: 160,
        anchorWidth: 40,
        popoverWidth: 200,
        viewportWidth: 390,
      }),
    ).toBe(80);
  });

  test("keeps the popover inside a 390px mobile viewport", () => {
    const left = clampPopoverLeft({
      anchorLeft: 8,
      anchorWidth: 36,
      popoverWidth: 240,
      viewportWidth: 390,
    });
    expect(left).toBe(12);
    expect(popoverFitsViewport(left, 240, 390)).toBe(true);

    const right = clampPopoverLeft({
      anchorLeft: 350,
      anchorWidth: 30,
      popoverWidth: 240,
      viewportWidth: 390,
    });
    expect(right).toBe(138);
    expect(popoverFitsViewport(right, 240, 390)).toBe(true);
  });
});
