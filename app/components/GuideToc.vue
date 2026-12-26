<script setup lang="ts">
import { Check } from "lucide-vue-next";

defineProps<{
  items: { id: string; title: string; complete?: boolean; tracked?: boolean }[];
}>();

const open = ref(false);
const route = useRoute();
</script>

<template>
  <nav class="guide-toc" aria-label="İçindekiler">
    <button
      type="button"
      class="guide-toc-toggle"
      :aria-expanded="open"
      @click="open = !open"
    >
      İçindekiler
      <span>{{ open ? "Gizle" : "Göster" }}</span>
    </button>
    <ol
      class="guide-toc-list"
      :class="open ? 'block' : 'hidden lg:block'"
    >
      <li v-for="item in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          class="guide-toc-link"
          :class="{ 'is-active': route.hash === `#${item.id}` }"
        >
          <span
            v-if="item.tracked"
            class="guide-toc-dot"
            :class="{ 'is-complete': item.complete }"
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

<style scoped>
.guide-toc-toggle {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  border: 1px solid var(--border);
  border-radius: 0.9rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
  padding: 0.8rem 1rem;
  text-align: left;
  font-size: 0.875rem;
  font-weight: 600;
}

.guide-toc-list {
  margin-top: 0.75rem;
}

.guide-toc-link {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  border-radius: 999px;
  padding: 0.4rem 0.65rem;
  color: var(--ink-secondary);
  font-size: 0.875rem;
}

.guide-toc-link:hover,
.guide-toc-link.is-active {
  background: var(--accent-soft);
  color: var(--ink);
}

.guide-toc-dot {
  margin-top: 0.15rem;
  display: inline-flex;
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
}

.guide-toc-dot.is-complete {
  border-color: var(--success-fill);
  background: var(--success-fill);
  color: var(--on-success);
}

@media (min-width: 1024px) {
  .guide-toc-toggle {
    display: none;
  }

  .guide-toc-list {
    display: block;
    margin-top: 0;
    border: 1px solid var(--border);
    border-radius: 1rem;
    background: var(--surface);
    box-shadow: var(--shadow-card);
    padding: 0.55rem;
  }
}
</style>
