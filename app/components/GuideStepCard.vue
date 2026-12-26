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
  <div class="guide-step-card" :class="{ 'is-complete': complete }">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <span class="guide-step-badge" :class="{ 'is-complete': complete }">
          <Check v-if="complete" :size="16" :stroke-width="2.4" aria-hidden="true" />
          <GuideIcon v-else :name="icon" :size="16" />
          <span v-if="stepNumber != null">{{ stepNumber }}</span>
        </span>
        <div class="min-w-0">
          <h2 class="text-2xl font-bold tracking-tight">
            {{ title }}
          </h2>
          <p class="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-[var(--ink-secondary)]">
            <span v-if="estimatedMinutes" class="pill">{{ estimatedMinutes }} dk</span>
            <span v-if="total" class="pill">{{ done }}/{{ total }} tamam</span>
          </p>
        </div>
      </div>
      <button
        v-if="total"
        type="button"
        class="guide-step-toggle"
        :class="{ 'is-complete': complete }"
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
  border: 1px solid var(--border);
  border-radius: 1rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
  padding: 1.3rem 1.2rem 1.4rem;
}

.guide-step-card.is-complete {
  border-color: var(--success-border);
}

.guide-step-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  min-width: 2.55rem;
  height: 2.55rem;
  padding: 0 0.6rem;
  border-radius: 0.8rem;
  background: var(--accent);
  color: var(--on-accent);
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.85rem;
  font-weight: 600;
}

.guide-step-badge.is-complete {
  background: var(--success-fill);
  color: var(--on-success);
}

.guide-step-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: 1px solid var(--border);
  border-radius: 0.7rem;
  padding: 0.45rem 0.75rem;
  background: var(--surface-muted);
  font-size: 0.85rem;
  font-weight: 600;
}

.guide-step-toggle.is-complete {
  border-color: var(--success-border);
  background: var(--success-soft);
  color: var(--success-ink);
}
</style>
