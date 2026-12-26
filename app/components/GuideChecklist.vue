<script setup lang="ts">
import type { ChecklistItem, GlossaryTerm, PathId } from "../../data/guides/types";
import { itemVisible } from "../../lib/guides";

const props = defineProps<{
  items: ChecklistItem[];
  pathId: PathId;
  checked: Record<string, boolean>;
  glossary?: GlossaryTerm[];
}>();

const emit = defineEmits<{
  toggle: [id: string];
}>();

const visible = computed(() =>
  props.items.filter((item) => itemVisible(item, props.pathId)),
);
</script>

<template>
  <ul class="space-y-2.5">
    <li v-for="item in visible" :key="item.id">
      <label
        class="guide-check"
        :class="{ 'is-checked': Boolean(checked[item.id]) }"
      >
        <input
          class="guide-check-input"
          type="checkbox"
          :checked="Boolean(checked[item.id])"
          @change="emit('toggle', item.id)"
        >
        <span class="guide-check-box" aria-hidden="true" />
        <span class="guide-prose text-[0.98rem] leading-6">
          <GuideRichText :text="item.text" :glossary="glossary" />
        </span>
      </label>
    </li>
  </ul>
</template>

<style scoped>
.guide-check {
  position: relative;
  display: flex;
  cursor: pointer;
  align-items: flex-start;
  gap: 0.8rem;
  border: 1px solid var(--border);
  border-radius: 0.9rem;
  background: var(--surface-muted);
  padding: 0.9rem 0.95rem;
}

.guide-check.is-checked {
  border-color: var(--success-border);
  background: var(--success-soft);
}

.guide-check-input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}

.guide-check-box {
  position: relative;
  margin-top: 0.15rem;
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  border: 2px solid var(--border);
  border-radius: 0.4rem;
  background: var(--surface);
}

.guide-check.is-checked .guide-check-box {
  border-color: var(--success-fill);
  background: var(--success-fill);
}

.guide-check.is-checked .guide-check-box::after {
  content: "";
  position: absolute;
  left: 0.32rem;
  top: 0.12rem;
  width: 0.32rem;
  height: 0.62rem;
  border: solid var(--on-success);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.guide-check-input:focus-visible + .guide-check-box {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}
</style>
