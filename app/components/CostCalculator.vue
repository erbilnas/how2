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
    own: true,
  };
  const streaming = props.calculator.streamingTiers.map((tier) => ({
    label: tier.label,
    value: tier.monthlyTry,
    display: formatTry(tier.monthlyTry),
    own: false,
  }));
  const max = Math.max(stack.value, ...streaming.map((row) => row.value), 1);
  return [stack, ...streaming].map((row) => ({
    ...row,
    width: `${Math.max(6, (row.value / max) * 100)}%`,
  }));
});
</script>

<template>
  <div class="cost-calc">
    <p class="text-sm text-[var(--ink-secondary)]">{{ calculator.usdTrySource }}</p>
    <div class="mt-4 grid gap-4 sm:grid-cols-3">
      <label class="block text-sm">
        <span class="text-[var(--ink-secondary)]">Kurulum yolu</span>
        <select
          class="cost-input"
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
        <span class="text-[var(--ink-secondary)]">USD/TRY kuru</span>
        <input
          v-model.number="usdTry"
          type="number"
          min="1"
          step="0.01"
          class="cost-input"
        >
      </label>
    </div>

    <dl class="cost-metric-grid mt-5 grid items-stretch gap-3 sm:grid-cols-2">
      <div class="cost-metric">
        <dt>Tahmini kurulum süresi</dt>
        <dd>
          {{ selectedPath?.setupMinutesMin }}-{{ selectedPath?.setupMinutesMax }} dk
        </dd>
      </div>
      <div class="cost-metric">
        <dt>Aylık maliyet</dt>
        <dd>
          {{ formatTry(cost.monthlyTry) }}
          <span>({{ formatUsd(cost.monthlyUsd) }})</span>
        </dd>
      </div>
      <div class="cost-metric">
        <dt>Yıllık maliyet</dt>
        <dd>
          {{ formatTry(cost.yearlyTry) }}
          <span>({{ formatUsd(cost.yearlyUsd) }})</span>
        </dd>
      </div>
      <div class="cost-metric">
        <dt>En ucuz 4 platforma göre yıllık fark</dt>
        <dd>
          {{ formatTry(annualSavingsTry(cost.yearlyTry, calculator.streamingTiers[0]?.monthlyTry ?? 0)) }}
        </dd>
      </div>
    </dl>

    <div class="mt-5 space-y-3">
      <div v-for="bar in bars" :key="bar.label">
        <div class="mb-1 flex items-baseline justify-between gap-3 text-sm">
          <span>{{ bar.label }}</span>
          <span class="font-mono-ui text-[var(--ink-secondary)]">{{ bar.display }}</span>
        </div>
        <div class="cost-bar-track">
          <div
            class="cost-bar-fill"
            :class="{ 'is-own': bar.own }"
            :style="{ width: bar.width }"
          />
        </div>
      </div>
    </div>

    <ul class="mt-4 space-y-1 text-sm text-[var(--ink-secondary)]">
      <li v-for="tier in calculator.streamingTiers" :key="tier.id">
        {{ tier.label }} ile yıllık tasarruf:
        {{ formatTry(annualSavingsTry(cost.yearlyTry, tier.monthlyTry)) }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.cost-input {
  margin-top: 0.5rem;
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 0.7rem;
  background: var(--surface);
  padding: 0.55rem 0.75rem;
}

.cost-metric {
  display: flex;
  height: 100%;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 0.95rem;
  background: var(--surface-muted);
  padding: 0.95rem 1rem;
}

.cost-metric dt {
  min-height: 2.5em;
  color: var(--ink-secondary);
  font-size: 0.85rem;
}

.cost-metric dd {
  margin-top: auto;
  padding-top: 0.3rem;
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.cost-metric dd span {
  color: var(--ink-secondary);
  font-size: 0.85rem;
  font-weight: 600;
}

.cost-bar-track {
  height: 0.7rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-muted);
}

.cost-bar-fill {
  height: 100%;
  border-radius: inherit;
  background: color-mix(in srgb, var(--ink-muted) 55%, var(--surface-muted));
}

.cost-bar-fill.is-own {
  background: var(--accent);
}
</style>
