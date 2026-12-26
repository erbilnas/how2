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
  <figure class="overflow-hidden rounded-lg border border-[var(--line)]">
    <figcaption
      class="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-sm"
    >
      <span class="font-mono-ui text-[var(--muted)]">{{ filename || language || "kod" }}</span>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[var(--ink)] hover:bg-[var(--paper)]"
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
    <pre v-else class="overflow-x-auto bg-[var(--paper)] p-4 text-sm leading-6"><code class="font-mono-ui">{{ code }}</code></pre>
  </figure>
</template>

<style scoped>
.guide-code :deep(pre) {
  margin: 0;
  padding: 1rem;
  overflow-x: auto;
  background: transparent !important;
}

.guide-code :deep(code) {
  font-family:
    ui-monospace,
    SFMono-Regular,
    Menlo,
    Monaco,
    Consolas,
    monospace;
}
</style>
