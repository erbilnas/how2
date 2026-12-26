<script setup lang="ts">
const props = defineProps<{
  code: string;
  filename?: string;
}>();

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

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
      <span class="font-mono-ui text-[var(--muted)]">{{ filename || "kod" }}</span>
      <button
        type="button"
        class="rounded-md px-2 py-1 text-[var(--ink)] hover:bg-[var(--paper)]"
        @click="copy"
      >
        {{ copied ? "Kopyalandı" : "Kopyala" }}
      </button>
    </figcaption>
    <pre class="overflow-x-auto bg-[var(--paper)] p-4 text-sm leading-6"><code class="font-mono-ui">{{ code }}</code></pre>
  </figure>
</template>
