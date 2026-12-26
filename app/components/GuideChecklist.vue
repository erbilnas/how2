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
  <ul class="space-y-2">
    <li v-for="item in visible" :key="item.id">
      <label
        class="flex cursor-pointer items-start gap-3 rounded-lg bg-[var(--panel)] px-3 py-3"
      >
        <input
          class="mt-1 size-4 shrink-0 accent-[var(--accent)]"
          type="checkbox"
          :checked="Boolean(checked[item.id])"
          @change="emit('toggle', item.id)"
        >
        <span class="guide-prose text-[0.98rem] leading-6">
          <GuideRichText :text="item.text" :glossary="glossary" />
        </span>
      </label>
    </li>
  </ul>
</template>
