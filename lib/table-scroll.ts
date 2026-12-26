export const TABLE_SCROLL_EDGE_PX = 2;
export const TABLE_SCROLL_NARROW_MQ = "(max-width: 767px)";

export interface TableScrollMetrics {
  scrollWidth: number;
  clientWidth: number;
  scrollLeft: number;
}

export interface TableScrollState {
  overflow: boolean;
  atStart: boolean;
  atEnd: boolean;
}

export function tableScrollState(
  metrics: TableScrollMetrics,
  edgePx = TABLE_SCROLL_EDGE_PX,
): TableScrollState {
  const overflow = metrics.scrollWidth > metrics.clientWidth + edgePx;
  if (!overflow) {
    return { overflow: false, atStart: true, atEnd: true };
  }

  const maxScroll = Math.max(0, metrics.scrollWidth - metrics.clientWidth);
  return {
    overflow: true,
    atStart: metrics.scrollLeft <= edgePx,
    atEnd: metrics.scrollLeft >= maxScroll - edgePx,
  };
}

export function showTableRightFade(state: TableScrollState): boolean {
  return state.overflow && !state.atEnd;
}

export function showTableLeftFade(state: TableScrollState): boolean {
  return state.overflow && !state.atStart;
}

export function showTableScrollCue(
  state: TableScrollState,
  isNarrow: boolean,
): boolean {
  return isNarrow && state.overflow && !state.atEnd;
}
