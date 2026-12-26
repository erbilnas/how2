<script setup lang="ts">
import { Info } from "lucide-vue-next";
import { clampPopoverLeft } from "../../lib/popover";

defineProps<{
  term: string;
  definition: string;
}>();

const open = ref(false);
const trigger = ref<HTMLElement | null>(null);
const popover = ref<HTMLElement | null>(null);
const popoverStyle = ref<Record<string, string>>({});
const tooltipId = useId();
const hoverCapable = ref(false);

function place() {
  const anchor = trigger.value;
  const panel = popover.value;
  if (!anchor || !panel) return;
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(288, window.innerWidth - 24);
  const left = clampPopoverLeft({
    anchorLeft: rect.left,
    anchorWidth: rect.width,
    popoverWidth: width,
    viewportWidth: window.innerWidth,
  });
  const below = rect.bottom + 8;
  const estimatedHeight = panel.offsetHeight || 72;
  const top =
    below + estimatedHeight > window.innerHeight - 8
      ? Math.max(8, rect.top - estimatedHeight - 8)
      : below;
  popoverStyle.value = {
    position: "fixed",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    maxWidth: "calc(100vw - 24px)",
  };
}

function show() {
  open.value = true;
  nextTick(() => place());
}

function hide() {
  open.value = false;
}

function toggle() {
  if (open.value) hide();
  else show();
}

function onPointerEnter() {
  if (hoverCapable.value) show();
}

function onPointerLeave() {
  if (hoverCapable.value) hide();
}

function onTriggerClick(event: MouseEvent) {
  event.preventDefault();
  toggle();
}

function onTriggerFocus(event: FocusEvent) {
  const target = event.target;
  if (target instanceof HTMLElement && target.matches(":focus-visible")) {
    show();
  }
}

function onDocumentPointer(event: Event) {
  if (!open.value) return;
  const target = event.target as Node | null;
  if (trigger.value?.contains(target) || popover.value?.contains(target)) return;
  hide();
}

function onKey(event: KeyboardEvent) {
  if (event.key === "Escape") hide();
}

onMounted(() => {
  hoverCapable.value = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.addEventListener("pointerdown", onDocumentPointer);
  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", place);
  window.addEventListener("scroll", place, true);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocumentPointer);
  document.removeEventListener("keydown", onKey);
  window.removeEventListener("resize", place);
  window.removeEventListener("scroll", place, true);
});
</script>

<template>
  <span class="guide-term">
    <button
      ref="trigger"
      type="button"
      class="guide-term-trigger"
      :aria-expanded="open"
      :aria-describedby="open ? tooltipId : undefined"
      @mouseenter="onPointerEnter"
      @mouseleave="onPointerLeave"
      @focus="onTriggerFocus"
      @click="onTriggerClick"
    >
      <span>{{ term }}</span>
      <Info class="guide-term-icon" :size="12" :stroke-width="2" aria-hidden="true" />
    </button>
    <span
      v-if="open"
      :id="tooltipId"
      ref="popover"
      class="guide-term-popover"
      role="tooltip"
      :style="popoverStyle"
    >
      {{ definition }}
    </span>
  </span>
</template>

<style scoped>
.guide-term {
  display: inline;
}

.guide-term-trigger {
  display: inline-flex;
  align-items: baseline;
  gap: 0.15rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: help;
  text-decoration: underline dotted;
  text-decoration-color: var(--accent);
  text-underline-offset: 0.18em;
}

.guide-term-icon {
  flex-shrink: 0;
  translate: 0 0.05em;
  color: var(--accent-ink);
}

.guide-term-popover {
  z-index: 40;
  display: block;
  width: min(18rem, calc(100vw - 24px));
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--border);
  border-radius: 0.8rem;
  background: var(--surface);
  color: var(--ink);
  font-size: 0.875rem;
  line-height: 1.5;
  box-shadow: var(--shadow-float);
}
</style>
