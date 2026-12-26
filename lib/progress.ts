import type { ChecklistItem, Guide, PathId } from "../data/guides/types";
import { sectionChecklistItems } from "./guides";

export interface StepProgress {
  id: string;
  estimatedMinutes: number;
  complete: boolean;
  done: number;
  total: number;
}

export function progressPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}

export function formatPercentTr(percent: number): string {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  return `%${clamped}`;
}

export function remainingMinutes(
  steps: { estimatedMinutes?: number; complete: boolean }[],
): number {
  return steps.reduce((sum, step) => {
    if (step.complete) return sum;
    return sum + Math.max(0, step.estimatedMinutes ?? 0);
  }, 0);
}

export function remainingMinutesPartial(
  steps: {
    estimatedMinutes?: number;
    complete: boolean;
    done?: number;
    total?: number;
  }[],
): number {
  const leftover = steps.reduce((sum, step) => {
    if (step.complete) return sum;
    const estimate = Math.max(0, step.estimatedMinutes ?? 0);
    const total = step.total ?? 0;
    const done = Math.min(Math.max(0, step.done ?? 0), total);
    if (total <= 0) return sum + estimate;
    return sum + estimate * ((total - done) / total);
  }, 0);
  return leftover > 0 ? Math.max(1, Math.round(leftover)) : 0;
}

export function formatRemainingTime(minutes: number): string {
  if (minutes <= 0) return "Bitti";
  if (minutes < 60) return `yaklaşık ${minutes} dk`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) return `yaklaşık ${hours} sa`;
  return `yaklaşık ${hours} sa ${rest} dk`;
}

export function isChecklistComplete(
  items: ChecklistItem[],
  checked: Record<string, boolean>,
): boolean {
  if (items.length === 0) return false;
  return items.every((item) => Boolean(checked[item.id]));
}

export function guideStepProgress(
  guide: Guide,
  pathId: PathId,
  checked: Record<string, boolean>,
): StepProgress[] {
  const steps: StepProgress[] = [];
  for (const section of guide.sections) {
    const items = sectionChecklistItems(guide, section.id, pathId);
    if (items.length === 0 && section.estimatedMinutes == null) continue;
    if (items.length === 0) continue;
    const done = items.filter((item) => checked[item.id]).length;
    steps.push({
      id: section.id,
      estimatedMinutes: section.estimatedMinutes ?? 0,
      complete: done === items.length,
      done,
      total: items.length,
    });
  }
  return steps;
}

export function completedStepCount(steps: StepProgress[]): number {
  return steps.filter((step) => step.complete).length;
}
