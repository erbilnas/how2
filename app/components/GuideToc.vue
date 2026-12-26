<script setup lang="ts">
defineProps<{
  items: { id: string; title: string }[];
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
        <a :href="`#${item.id}`" class="text-[var(--muted)] hover:text-[var(--ink)]">
          {{ item.title }}
        </a>
      </li>
    </ol>
  </nav>
</template>
