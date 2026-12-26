<script setup lang="ts">
import { Check } from "lucide-vue-next";
import type { GlossaryTerm } from "../../data/guides/types";

defineProps<{
  title: string;
  stepNumber?: number;
  icon?: string;
  estimatedMinutes?: number;
  done: number;
  total: number;
  complete: boolean;
  tip?: string;
  why?: string;
  glossary?: GlossaryTerm[];
}>();

const emit = defineEmits<{
  toggleComplete: [];
}>();
</script>

<template>
  <div class="guide-step-card">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="flex min-w-0 items-start gap-3">
        <span class="guide-step-badge">
          <GuideIcon :name="icon" :size="16" />
          <span v-if="stepNumber != null">{{ stepNumber }}</span>
        </span>
        <div class="min-w-0">
          <h2 class="font-display text-2xl font-semibold tracking-tight">
            {{ title }}
          </h2>
          <p class="mt-1 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
            <span v-if="estimatedMinutes">{{ estimatedMinutes }} dk</span>
            <span v-if="total">{{ done }}/{{ total }} tamam</span>
          </p>
        </div>
      </div>
      <button
        v-if="total"
        type="button"
        class="guide-step-toggle"
        :aria-pressed="complete"
        @click="emit('toggleComplete')"
      >
        <Check :size="14" :stroke-width="2" aria-hidden="true" />
        {{ complete ? "Bölüm tamam" : "Bölümü işaretle" }}
      </button>
    </div>
    <div v-if="tip || why" class="mt-4 space-y-3">
      <GuideCallout v-if="tip" kind="tip" :text="tip" :glossary="glossary" />
      <GuideCallout v-if="why" kind="why" :text="why" :glossary="glossary" />
    </div>
    <div class="mt-5">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.guide-step-card {
  border-radius: 1rem;
  background: color-mix(in srgb, var(--panel) 55%, var(--paper));
  padding: 1.15rem 1.1rem 1.25rem;
}

.guide-step-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  min-width: 2.4rem;
  height: 2.4rem;
  padding: 0 0.55rem;
  border-radius: 0.7rem;
  background: var(--paper);
  font-size: 0.85rem;
  font-weight: 600;
}

.guide-step-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border-radius: 0.5rem;
  padding: 0.4rem 0.7rem;
  background: var(--paper);
  font-size: 0.85rem;
}
</style>
