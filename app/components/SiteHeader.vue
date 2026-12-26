<script setup lang="ts">
const colorMode = useColorMode();

function toggleTheme() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
}
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--paper)]">
    <div
      class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8"
    >
      <NuxtLink to="/" class="flex items-baseline gap-2" aria-label="how2 ana sayfa">
        <span class="font-display text-2xl font-semibold tracking-tight">how2</span>
        <span class="text-xs text-[var(--muted)]">erbilnas.com</span>
      </NuxtLink>
      <ClientOnly>
        <button
          type="button"
          class="rounded-md px-2 py-1 text-sm text-[var(--muted)] hover:text-[var(--ink)]"
          :aria-label="colorMode.value === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'"
          @click="toggleTheme"
        >
          {{ colorMode.value === "dark" ? "Açık tema" : "Koyu tema" }}
        </button>
        <template #fallback>
          <span class="px-2 py-1 text-sm text-[var(--muted)]">Tema</span>
        </template>
      </ClientOnly>
    </div>
  </header>
</template>
