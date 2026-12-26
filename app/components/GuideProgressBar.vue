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
</script>

<template>
  <div class="guide-progress-bar">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span class="inline-flex items-center gap-1.5">
          <ListChecks :size="15" :stroke-width="1.75" aria-hidden="true" />
          {{ shownDone }} / {{ total }} adım
        </span>
        <span>{{ formatPercentTr(percent) }}</span>
        <span class="text-[var(--muted)]">{{ shownSteps }} / {{ totalSteps }} bölüm</span>
        <span class="inline-flex items-center gap-1.5 text-[var(--muted)]">
          <Clock :size="15" :stroke-width="1.75" aria-hidden="true" />
          Kalan süre: {{ formatRemainingTime(remaining) }}
        </span>
      </p>
      <div class="flex items-center gap-2 text-sm">
        <template v-if="resetArmed">
          <span class="text-[var(--muted)]">İlerleme silinsin mi?</span>
          <button type="button" class="underline" @click="emit('confirm')">Evet, sıfırla</button>
          <button type="button" class="text-[var(--muted)]" @click="emit('cancel')">Vazgeç</button>
        </template>
        <button
          v-else
          type="button"
          class="text-[var(--muted)] hover:text-[var(--ink)]"
          @click="emit('reset')"
        >
          Sıfırla
        </button>
      </div>
    </div>
    <div
      class="mt-3 h-2 overflow-hidden rounded-full bg-[var(--line)]"
      role="progressbar"
      :aria-valuenow="shownDone"
      aria-valuemin="0"
      :aria-valuemax="total"
      :aria-valuetext="`${formatPercentTr(percent)} tamamlandı`"
    >
      <div
        class="guide-progress-fill h-full bg-[var(--accent)]"
        :style="{ width: `${percent}%` }"
      />
    </div>
  </div>
</template>

<style scoped>
.guide-progress-bar {
  border-bottom: 1px solid var(--line);
  background: var(--paper);
  padding: 0.75rem 0;
}

.guide-progress-fill {
  transition: width 280ms ease;
}

@media (prefers-reduced-motion: reduce) {
  .guide-progress-fill {
    transition: none;
  }
}
</style>
