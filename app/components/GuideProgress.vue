<script setup lang="ts">
defineProps<{
  done: number;
  total: number;
  resetArmed: boolean;
}>();

const emit = defineEmits<{
  reset: [];
  confirm: [];
  cancel: [];
}>();

const percent = (done: number, total: number) =>
  total === 0 ? 0 : Math.round((done / total) * 100);
</script>

<template>
  <div class="rounded-lg bg-[var(--panel)] px-4 py-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm">
        {{ done }} / {{ total }} adım tamamlandı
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
      :aria-valuenow="done"
      aria-valuemin="0"
      :aria-valuemax="total"
    >
      <div
        class="h-full bg-[var(--accent)]"
        :style="{ width: `${percent(done, total)}%` }"
      />
    </div>
  </div>
</template>
