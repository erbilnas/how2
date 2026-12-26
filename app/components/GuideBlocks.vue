<script setup lang="ts">
import type { Guide, GuideBlock, PathId } from "../../data/guides/types";
import { blockVisible } from "../../lib/guides";

const props = defineProps<{
  guide: Guide;
  blocks: GuideBlock[];
  pathId: PathId;
  checked: Record<string, boolean>;
  sectionId: string;
}>();

const emit = defineEmits<{
  toggle: [id: string];
  "update:pathId": [value: PathId];
}>();

const selectedPath = computed(
  () => props.guide.paths.find((path) => path.id === props.pathId) ?? props.guide.paths[0],
);

const visible = computed(() =>
  props.blocks.filter((block) => blockVisible(block, props.pathId)),
);

function assertNever(block: never): never {
  throw new Error(`Unhandled block: ${JSON.stringify(block)}`);
}
</script>

<template>
  <div class="space-y-5">
    <template v-for="(block, index) in visible" :key="`${sectionId}-${index}`">
      <p v-if="block.type === 'prose'" class="guide-prose">
        <GuideRichText :text="block.text" :glossary="guide.glossary" />
      </p>
      <GuideChecklist
        v-else-if="block.type === 'checklist'"
        :items="block.items"
        :path-id="pathId"
        :checked="checked"
        :glossary="guide.glossary"
        @toggle="emit('toggle', $event)"
      />
      <GuideCodeBlock
        v-else-if="block.type === 'code'"
        :code="block.code"
        :filename="block.filename"
        :language="block.language"
      />
      <GuideTable
        v-else-if="block.type === 'table'"
        :columns="block.columns"
        :rows="block.rows"
      />
      <figure v-else-if="block.type === 'image'" class="mx-auto max-w-md">
        <img
          :src="block.src"
          :alt="block.alt"
          :width="block.width"
          :height="block.height"
          class="h-auto w-full"
        >
        <figcaption class="mt-3 text-sm text-[var(--ink-secondary)]">
          {{ block.caption }}
        </figcaption>
      </figure>
      <dl v-else-if="block.type === 'glossary'" class="space-y-4">
        <div v-for="item in block.items" :key="item.term">
          <dt class="font-medium">{{ item.term }}</dt>
          <dd class="mt-1 text-[var(--ink-secondary)]">{{ item.definition }}</dd>
        </div>
      </dl>
      <CostCalculator
        v-else-if="block.type === 'calculator' && guide.calculator"
        :calculator="guide.calculator"
        :paths="guide.paths"
        :path-id="pathId"
        @update:path-id="emit('update:pathId', $event)"
      />
      <dl
        v-else-if="block.type === 'pathSummary' && selectedPath"
        class="path-summary-grid"
      >
        <div
          v-for="row in selectedPath.summary"
          :key="row.label"
          class="path-summary-card"
        >
          <dt class="text-sm text-[var(--ink-secondary)]">{{ row.label }}</dt>
          <dd class="mt-1">{{ row.value }}</dd>
        </div>
      </dl>
      <GuideFlowDiagram
        v-else-if="block.type === 'flow'"
        :nodes="block.nodes"
        :caption="block.caption"
      />
      <GuideCallout
        v-else-if="block.type === 'callout'"
        :kind="block.kind"
        :text="block.text"
        :glossary="guide.glossary"
      />
      <template v-else-if="block.type === 'calculator' || block.type === 'pathSummary'" />
      <template v-else>
        {{ assertNever(block) }}
      </template>
    </template>
  </div>
</template>

<style scoped>
.path-summary-grid {
  display: grid;
  grid-template-columns: 1fr;
  align-items: stretch;
  gap: 0.75rem;
}

.path-summary-card {
  display: flex;
  height: 100%;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 0.85rem;
  background: var(--surface-muted);
  padding: 0.85rem 1rem;
}

.path-summary-card dd {
  margin-top: 0.35rem;
}

@media (min-width: 640px) {
  .path-summary-grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
