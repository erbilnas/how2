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
    <p class="text-sm font-semibold text-[var(--ink-secondary)]">Yol seçici</p>
    <div class="path-switch" role="radiogroup" aria-label="Kurulum yolu">
      <button
        v-for="path in paths"
        :key="path.id"
        type="button"
        role="radio"
        class="path-switch-btn"
        :class="{ 'is-active': modelValue === path.id }"
        :aria-checked="modelValue === path.id"
        @click="emit('update:modelValue', path.id)"
      >
        {{ path.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.path-switch {
  display: grid;
  grid-template-columns: 1fr;
  align-items: stretch;
  gap: 0.35rem;
  margin-top: 0.7rem;
  padding: 0.3rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface-muted);
}

.path-switch-btn {
  display: flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 0.7rem 0.95rem;
  color: var(--ink-secondary);
  font-size: 0.9rem;
  font-weight: 600;
  text-align: center;
}

.path-switch-btn.is-active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-card);
}

@media (min-width: 640px) {
  .path-switch {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
