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
  border-radius: 0.9rem;
  padding: 0.95rem 1.05rem 1rem 1.1rem;
  border: 1px solid transparent;
  border-left-width: 4px;
}

.guide-callout-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.875rem;
  font-weight: 700;
}

.guide-callout-tip {
  background: var(--tip-soft);
  border-color: var(--tip-border);
  border-left-color: var(--tip);
}

.guide-callout-tip .guide-callout-label {
  color: var(--tip-ink);
}

.guide-callout-why {
  background: var(--why-soft);
  border-color: var(--why-border);
  border-left-color: var(--why);
}

.guide-callout-why .guide-callout-label {
  color: var(--why-ink);
}
</style>
