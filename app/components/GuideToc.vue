<script setup lang="ts">
import { Check } from "lucide-vue-next";

defineProps<{
  items: { id: string; title: string; complete?: boolean; tracked?: boolean }[];
}>();

const open = ref(false);
</script>

<template>
  <nav aria-label="İçindekiler">
    <button
      type="button"
      class="flex w-full items-center justify-between rounded-lg bg-[var(--panel)] px-4 py-3 text-left text-sm lg:hidden"
      :aria-expanded="open"
      @click="open = !open"
    >
      İçindekiler
      <span>{{ open ? "Gizle" : "Göster" }}</span>
    </button>
    <ol
      class="mt-3 space-y-2 text-sm lg:mt-0 lg:block"
      :class="open ? 'block' : 'hidden lg:block'"
    >
      <li v-for="item in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          class="flex items-start gap-2 text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <span
            v-if="item.tracked"
            class="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-[var(--line)]"
            :class="item.complete ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--paper)]' : ''"
            aria-hidden="true"
          >
            <Check v-if="item.complete" :size="10" :stroke-width="2.5" />
          </span>
          <span>{{ item.title }}</span>
        </a>
      </li>
    </ol>
  </nav>
</template>
