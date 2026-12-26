import type { Guide, PathId } from "../../data/guides/types";
import { sectionChecklistItems, visibleChecklistItems } from "../../lib/guides";
import {
  completedStepCount,
  guideStepProgress,
  remainingMinutesPartial,
} from "../../lib/progress";

function pathKey(slug: string) {
  return `how2:path:${slug}`;
}

function checksKey(slug: string) {
  return `how2:checks:${slug}`;
}

export function useGuideProgress(guide: Guide) {
  const pathId = useState<PathId>(`guide-path-${guide.slug}`, () => guide.defaultPathId);
  const checked = useState<Record<string, boolean>>(
    `guide-checks-${guide.slug}`,
    () => ({}),
  );
  const hydrated = useState(`guide-hydrated-${guide.slug}`, () => false);
  const resetArmed = ref(false);

  const visibleItems = computed(() => visibleChecklistItems(guide, pathId.value));
  const doneCount = computed(
    () => visibleItems.value.filter((item) => checked.value[item.id]).length,
  );
  const totalCount = computed(() => visibleItems.value.length);
  const selectedPath = computed(
    () => guide.paths.find((path) => path.id === pathId.value) ?? guide.paths[0],
  );
  const steps = computed(() =>
    guideStepProgress(guide, pathId.value, checked.value),
  );
  const remaining = computed(() => remainingMinutesPartial(steps.value));
  const doneSteps = computed(() => completedStepCount(steps.value));
  const totalSteps = computed(() => steps.value.length);

  function persist() {
    if (!import.meta.client || !hydrated.value) return;
    localStorage.setItem(pathKey(guide.slug), pathId.value);
    localStorage.setItem(checksKey(guide.slug), JSON.stringify(checked.value));
  }

  function setPath(next: PathId) {
    if (!guide.paths.some((path) => path.id === next)) return;
    pathId.value = next;
    persist();
  }

  function toggleItem(id: string) {
    checked.value = { ...checked.value, [id]: !checked.value[id] };
    persist();
  }

  function toggleSection(sectionId: string) {
    const items = sectionChecklistItems(guide, sectionId, pathId.value);
    if (items.length === 0) return;
    const complete = items.every((item) => checked.value[item.id]);
    const next = { ...checked.value };
    for (const item of items) next[item.id] = !complete;
    checked.value = next;
    persist();
  }

  function requestReset() {
    resetArmed.value = true;
  }

  function cancelReset() {
    resetArmed.value = false;
  }

  function confirmReset() {
    checked.value = {};
    resetArmed.value = false;
    persist();
  }

  onMounted(() => {
    const storedPath = localStorage.getItem(pathKey(guide.slug));
    if (storedPath && guide.paths.some((path) => path.id === storedPath)) {
      pathId.value = storedPath;
    }
    const storedChecks = localStorage.getItem(checksKey(guide.slug));
    if (storedChecks) {
      try {
        const parsed = JSON.parse(storedChecks) as Record<string, boolean>;
        if (parsed && typeof parsed === "object") checked.value = parsed;
      } catch {
        checked.value = {};
      }
    }
    hydrated.value = true;
  });

  return {
    pathId,
    checked,
    selectedPath,
    visibleItems,
    doneCount,
    totalCount,
    remaining,
    doneSteps,
    totalSteps,
    hydrated,
    resetArmed,
    setPath,
    toggleItem,
    toggleSection,
    requestReset,
    cancelReset,
    confirmReset,
  };
}
