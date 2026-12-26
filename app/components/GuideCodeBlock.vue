<script setup lang="ts">
import { Check, Copy } from "lucide-vue-next";
import { contentKey } from "../../lib/highlight";

const props = defineProps<{
  code: string;
  filename?: string;
  language?: string;
}>();

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

const cacheKey = computed(
  () => `code-${contentKey(`${props.language ?? ""}:${props.filename ?? ""}:${props.code}`)}`,
);

const { data: highlighted } = await useAsyncData(cacheKey, async () => {
  try {
    return await $fetch<{ html: string }>("/api/highlight", {
      method: "POST",
      body: {
        code: props.code,
        language: props.language,
        filename: props.filename,
      },
    });
  } catch {
    return { html: "" };
  }
});

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code);
    copied.value = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    copied.value = false;
  }
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <figure class="guide-code-frame">
    <figcaption class="guide-code-bar">
      <span class="guide-code-name">{{ filename || language || "kod" }}</span>
      <button
        type="button"
        class="guide-code-copy"
        :class="{ 'is-copied': copied }"
        @click="copy"
      >
        <Check v-if="copied" :size="14" :stroke-width="2" aria-hidden="true" />
        <Copy v-else :size="14" :stroke-width="2" aria-hidden="true" />
        {{ copied ? "Kopyalandı" : "Kopyala" }}
      </button>
    </figcaption>
    <div
      v-if="highlighted?.html"
      class="guide-code overflow-x-auto text-sm leading-6"
      v-html="highlighted.html"
    />
    <pre v-else class="overflow-x-auto p-4 text-sm leading-6"><code class="font-mono-ui">{{ code }}</code></pre>
  </figure>
</template>

<style scoped>
.guide-code-frame {
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 0.95rem;
  background: var(--code-bg);
  box-shadow: var(--shadow-card);
}

.guide-code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border-bottom: 1px solid var(--border);
  background: var(--surface-muted);
  padding: 0.55rem 0.75rem;
}

.guide-code-name {
  border-radius: 999px;
  background: var(--surface);
  padding: 0.18rem 0.6rem;
  color: var(--ink-secondary);
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.75rem;
  font-weight: 500;
}

.guide-code-copy {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: 1px solid var(--border);
  border-radius: 0.6rem;
  background: var(--surface);
  padding: 0.3rem 0.6rem;
  color: var(--ink);
  font-size: 0.8rem;
  font-weight: 600;
  box-shadow: 0 1px 0 var(--border);
}

.guide-code-copy.is-copied {
  border-color: var(--success-border);
  background: var(--success-soft);
  color: var(--success-ink);
}

.guide-code :deep(pre) {
  margin: 0;
  padding: 1rem;
  overflow-x: auto;
  background: transparent !important;
}

.guide-code :deep(code) {
  font-family: "JetBrains Mono", ui-monospace, monospace;
}
</style>
