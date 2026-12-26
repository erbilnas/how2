export interface PopoverClampInput {
  anchorLeft: number;
  anchorWidth: number;
  popoverWidth: number;
  viewportWidth: number;
  padding?: number;
}

export function clampPopoverLeft(input: PopoverClampInput): number {
  const padding = input.padding ?? 12;
  const centered =
    input.anchorLeft + input.anchorWidth / 2 - input.popoverWidth / 2;
  const min = padding;
  const max = Math.max(padding, input.viewportWidth - input.popoverWidth - padding);
  return Math.min(max, Math.max(min, centered));
}

export function popoverFitsViewport(
  left: number,
  popoverWidth: number,
  viewportWidth: number,
  padding = 12,
): boolean {
  return left >= padding && left + popoverWidth <= viewportWidth - padding;
}
