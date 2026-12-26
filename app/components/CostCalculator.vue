<script setup lang="ts">
import type { GuideCalculator, GuidePath, PathId } from "../../data/guides/types";
import {
  annualSavingsTry,
  estimateCost,
  formatTry,
  formatUsd,
} from "../../lib/cost";

const props = defineProps<{
  calculator: GuideCalculator;
  paths: GuidePath[];
  pathId: PathId;
}>();

const emit = defineEmits<{
  "update:pathId": [value: PathId];
}>();

const infusePro = ref(false);
const usdTry = ref(props.calculator.defaultUsdTry);

const selectedPath = computed(
  () => props.paths.find((path) => path.id === props.pathId) ?? props.paths[0],
);

const cost = computed(() =>
  estimateCost({
    monthlyUsd: selectedPath.value?.monthlyUsd ?? 0,
    usdTry: Number(usdTry.value) || 0,
    infusePro: infusePro.value,
    infuseMonthlyTry: props.calculator.infuseMonthlyTry,
  }),
);

const bars = computed(() => {
  const stack = {
    label: selectedPath.value?.label ?? "Bu kurulum",
    value: cost.value.monthlyTry,
    display: formatTry(cost.value.monthlyTry),
  };
  const streaming = props.calculator.streamingTiers.map((tier) => ({
    label: tier.label,
    value: tier.monthlyTry,
    display: formatTry(tier.monthlyTry),
  }));
  const max = Math.max(stack.value, ...streaming.map((row) => row.value), 1);
  return [stack, ...streaming].map((row) => ({
    ...row,
    width: `${Math.max(6, (row.value / max) * 100)}%`,
  }));
});
</script>

<template>
  <div class="space-y-6">
    <p class="text-sm text-[var(--muted)]">{{ calculator.usdTrySource }}</p>
    <div class="grid gap-4 sm:grid-cols-3">
      <label class="block text-sm">
        <span class="text-[var(--muted)]">Kurulum yolu</span>
        <select
          class="mt-2 w-full rounded-md border border-[var(--line)] bg-[var(--paper)] px-3 py-2"
          :value="pathId"
          @change="emit('update:pathId', ($event.target as HTMLSelectElement).value)"
        >
          <option v-for="path in paths" :key="path.id" :value="path.id">
            {{ path.label }}
          </option>
        </select>
      </label>
      <label class="flex items-end gap-2 text-sm">
        <input v-model="infusePro" type="checkbox" class="size-4 accent-[var(--accent)]">
        <span>Infuse Pro (+{{ calculator.infuseMonthlyTry }} TL/ay)</span>
      </label>
      <label class="block text-sm">
        <span class="text-[var(--muted)]">USD/TRY kuru</span>
        <input
          v-model.number="usdTry"
          type="number"
          min="1"
          step="0.01"
          class="mt-2 w-full rounded-md border border-[var(--line)] bg-[var(--paper)] px-3 py-2"
        >
      </label>
    </div>

    <dl class="grid gap-3 sm:grid-cols-2">
      <div class="rounded-lg bg-[var(--panel)] px-4 py-3">
        <dt class="text-sm text-[var(--muted)]">Tahmini kurulum süresi</dt>
        <dd class="mt-1 text-lg">
          {{ selectedPath?.setupMinutesMin }}-{{ selectedPath?.setupMinutesMax }} dk
        </dd>
      </div>
      <div class="rounded-lg bg-[var(--panel)] px-4 py-3">
        <dt class="text-sm text-[var(--muted)]">Aylık maliyet</dt>
        <dd class="mt-1 text-lg">
          {{ formatTry(cost.monthlyTry) }}
          <span class="text-sm text-[var(--muted)]">({{ formatUsd(cost.monthlyUsd) }})</span>
        </dd>
      </div>
      <div class="rounded-lg bg-[var(--panel)] px-4 py-3">
        <dt class="text-sm text-[var(--muted)]">Yıllık maliyet</dt>
        <dd class="mt-1 text-lg">
          {{ formatTry(cost.yearlyTry) }}
          <span class="text-sm text-[var(--muted)]">({{ formatUsd(cost.yearlyUsd) }})</span>
        </dd>
      </div>
      <div class="rounded-lg bg-[var(--panel)] px-4 py-3">
        <dt class="text-sm text-[var(--muted)]">En ucuz 4 platforma göre yıllık fark</dt>
        <dd class="mt-1 text-lg">
          {{ formatTry(annualSavingsTry(cost.yearlyTry, calculator.streamingTiers[0]?.monthlyTry ?? 0)) }}
        </dd>
      </div>
    </dl>

    <div class="space-y-3">
      <div v-for="bar in bars" :key="bar.label">
        <div class="mb-1 flex items-baseline justify-between gap-3 text-sm">
          <span>{{ bar.label }}</span>
          <span class="text-[var(--muted)]">{{ bar.display }}</span>
        </div>
        <div class="h-3 overflow-hidden rounded-full bg-[var(--line)]">
          <div class="h-full bg-[var(--accent)]" :style="{ width: bar.width }" />
        </div>
      </div>
    </div>

    <ul class="space-y-1 text-sm text-[var(--muted)]">
      <li v-for="tier in calculator.streamingTiers" :key="tier.id">
        {{ tier.label }} ile yıllık tasarruf:
        {{ formatTry(annualSavingsTry(cost.yearlyTry, tier.monthlyTry)) }}
      </li>
    </ul>
  </div>
</template>
