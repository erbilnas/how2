<script setup lang="ts">
import type { CalloutKind, GlossaryTerm } from "../../data/guides/types";

defineProps<{
  kind: CalloutKind;
  text: string;
  glossary?: GlossaryTerm[];
}>();
</script>

<template>
  <aside
    class="guide-callout"
    :class="kind === 'tip' ? 'guide-callout-tip' : 'guide-callout-why'"
  >
    <p class="guide-callout-label">
      <GuideIcon :name="kind === 'tip' ? 'tip' : 'why'" :size="16" />
      <span>{{ kind === "tip" ? "İpucu" : "Neden bunu yapıyoruz?" }}</span>
    </p>
    <p class="guide-prose mt-2 text-[0.98rem]">
      <GuideRichText :text="text" :glossary="glossary" />
    </p>
  </aside>
</template>

<style scoped>
.guide-callout {
  border-radius: 0.75rem;
  padding: 0.9rem 1rem;
  background: var(--panel);
}

.guide-callout-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.875rem;
  font-weight: 600;
}

.guide-callout-why {
  background: color-mix(in srgb, var(--panel) 70%, var(--paper));
}
</style>
