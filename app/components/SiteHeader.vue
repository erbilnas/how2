<script setup lang="ts">
const colorMode = useColorMode();

function toggleTheme() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
}
</script>

<template>
  <header class="site-header">
    <div
      class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8"
    >
      <NuxtLink to="/" class="flex items-center gap-2.5" aria-label="how2 ana sayfa">
        <span class="brand-mark">how2</span>
        <span class="hidden text-sm text-[var(--ink-secondary)] sm:inline">erbilnas.com</span>
      </NuxtLink>
      <ClientOnly>
        <button
          type="button"
          class="theme-toggle"
          :aria-label="colorMode.value === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'"
          @click="toggleTheme"
        >
          {{ colorMode.value === "dark" ? "Açık tema" : "Koyu tema" }}
        </button>
        <template #fallback>
          <span class="theme-toggle">Tema</span>
        </template>
      </ClientOnly>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
  border-bottom: 1px solid var(--border);
  background: var(--header-bg);
  backdrop-filter: blur(16px);
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.28rem 0.75rem;
  background: var(--accent);
  color: var(--on-accent);
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.theme-toggle {
  border: 1px solid var(--border);
  border-radius: 0.7rem;
  background: var(--surface);
  padding: 0.4rem 0.75rem;
  color: var(--ink-secondary);
  font-size: 0.875rem;
  font-weight: 600;
  box-shadow: var(--shadow-card);
}

.theme-toggle:hover {
  color: var(--ink);
  border-color: var(--accent-border);
}
</style>
