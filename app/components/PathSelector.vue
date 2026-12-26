<script setup lang="ts">
import type { GuidePath, PathId } from "../../data/guides/types";

defineProps<{
  paths: GuidePath[];
  modelValue: PathId;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: PathId];
}>();
</script>

<template>
  <div>
    <p class="text-sm text-[var(--muted)]">Yol seçici</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Kurulum yolu">
      <button
        v-for="path in paths"
        :key="path.id"
        type="button"
        role="radio"
        class="rounded-lg border px-4 py-3 text-left text-sm transition-colors"
        :class="
          modelValue === path.id
            ? 'border-[var(--accent)] bg-[var(--panel)] text-[var(--ink)]'
            : 'border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]'
        "
        :aria-checked="modelValue === path.id"
        @click="emit('update:modelValue', path.id)"
      >
        {{ path.label }}
      </button>
    </div>
  </div>
</template>
