<script setup lang="ts">
import { Clock, ListChecks } from "lucide-vue-next";
import { formatPercentTr, formatRemainingTime, progressPercent } from "../../lib/progress";

const props = defineProps<{
  done: number;
  total: number;
  remainingMinutes: number;
  completedSteps: number;
  totalSteps: number;
  hydrated: boolean;
  resetArmed: boolean;
}>();

const emit = defineEmits<{
  reset: [];
  confirm: [];
  cancel: [];
}>();

const shownDone = computed(() => (props.hydrated ? props.done : 0));
const shownSteps = computed(() => (props.hydrated ? props.completedSteps : 0));
const percent = computed(() => progressPercent(shownDone.value, props.total));
const remaining = computed(() => props.remainingMinutes);
const complete = computed(() => props.hydrated && props.total > 0 && shownDone.value >= props.total);
</script>

<template>
  <div class="guide-progress-bar" :class="{ 'is-complete': complete }">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="flex flex-wrap items-center gap-2 text-sm">
        <span class="progress-pill">
          <ListChecks :size="15" :stroke-width="1.75" aria-hidden="true" />
          {{ shownDone }} / {{ total }} adım
        </span>
        <span class="progress-pill">{{ formatPercentTr(percent) }}</span>
        <span class="progress-pill">{{ shownSteps }} / {{ totalSteps }} bölüm</span>
        <span class="progress-pill">
          <Clock :size="15" :stroke-width="1.75" aria-hidden="true" />
          Kalan süre: {{ formatRemainingTime(remaining) }}
        </span>
      </p>
      <div class="flex items-center gap-2 text-sm">
        <template v-if="resetArmed">
          <span class="text-[var(--ink-secondary)]">İlerleme silinsin mi?</span>
          <button type="button" class="font-semibold text-[var(--accent-ink)]" @click="emit('confirm')">Evet, sıfırla</button>
          <button type="button" class="text-[var(--ink-secondary)]" @click="emit('cancel')">Vazgeç</button>
        </template>
        <button
          v-else
          type="button"
          class="text-[var(--ink-secondary)] hover:text-[var(--ink)]"
          @click="emit('reset')"
        >
          Sıfırla
        </button>
      </div>
    </div>
    <div
      class="progress-track"
      role="progressbar"
      :aria-valuenow="shownDone"
      aria-valuemin="0"
      :aria-valuemax="total"
      :aria-valuetext="`${formatPercentTr(percent)} tamamlandı`"
    >
      <div
        class="guide-progress-fill"
        :style="{ width: `${percent}%` }"
      />
    </div>
  </div>
</template>

<style scoped>
.guide-progress-bar {
  border: 1px solid var(--border);
  border-radius: 1rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
  padding: 0.85rem 1rem 0.95rem;
}

.guide-progress-bar.is-complete {
  border-color: var(--success-border);
  background: var(--success-soft);
}

.progress-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border-radius: 999px;
  background: var(--surface-muted);
  padding: 0.22rem 0.6rem;
  font-weight: 600;
}

.is-complete .progress-pill {
  background: color-mix(in srgb, var(--success) 14%, var(--surface));
  color: var(--success-ink);
}

.progress-track {
  margin-top: 0.75rem;
  height: 0.55rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-muted);
}

.guide-progress-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--accent), var(--success-bright));
  transition: width 280ms ease;
}

.is-complete .guide-progress-fill {
  background: var(--success-fill);
}

@media (prefers-reduced-motion: reduce) {
  .guide-progress-fill {
    transition: none;
  }
}
</style>
