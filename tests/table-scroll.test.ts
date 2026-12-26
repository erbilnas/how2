import { describe, expect, test } from "bun:test";
import {
  showTableLeftFade,
  showTableRightFade,
  showTableScrollCue,
  tableScrollState,
} from "../lib/table-scroll";

describe("table scroll hint", () => {
  test("no overflow hides fades and the cue", () => {
    const state = tableScrollState({
      scrollWidth: 640,
      clientWidth: 640,
      scrollLeft: 0,
    });
    expect(state).toEqual({ overflow: false, atStart: true, atEnd: true });
    expect(showTableRightFade(state)).toBe(false);
    expect(showTableLeftFade(state)).toBe(false);
    expect(showTableScrollCue(state, true)).toBe(false);
  });

  test("overflow at the start shows the right fade and narrow cue", () => {
    const state = tableScrollState({
      scrollWidth: 720,
      clientWidth: 360,
      scrollLeft: 0,
    });
    expect(state.overflow).toBe(true);
    expect(state.atStart).toBe(true);
    expect(state.atEnd).toBe(false);
    expect(showTableRightFade(state)).toBe(true);
    expect(showTableLeftFade(state)).toBe(false);
    expect(showTableScrollCue(state, true)).toBe(true);
    expect(showTableScrollCue(state, false)).toBe(false);
  });

  test("overflow in the middle shows both fades and the cue", () => {
    const state = tableScrollState({
      scrollWidth: 720,
      clientWidth: 360,
      scrollLeft: 120,
    });
    expect(showTableRightFade(state)).toBe(true);
    expect(showTableLeftFade(state)).toBe(true);
    expect(showTableScrollCue(state, true)).toBe(true);
  });

  test("overflow at the right edge hides the right fade and the cue", () => {
    const state = tableScrollState({
      scrollWidth: 720,
      clientWidth: 360,
      scrollLeft: 360,
    });
    expect(state.atEnd).toBe(true);
    expect(showTableRightFade(state)).toBe(false);
    expect(showTableLeftFade(state)).toBe(true);
    expect(showTableScrollCue(state, true)).toBe(false);
  });
});
