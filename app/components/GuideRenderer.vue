<script setup lang="ts">
import type { Guide, GuideBlock, PathId } from "../../data/guides/types";
import { blockVisible, sectionChecklistItems } from "../../lib/guides";

const props = defineProps<{
  guide: Guide;
  pathId: PathId;
  checked: Record<string, boolean>;
}>();

const emit = defineEmits<{
  toggle: [id: string];
  "update:pathId": [value: PathId];
}>();

const selectedPath = computed(
  () => props.guide.paths.find((path) => path.id === props.pathId) ?? props.guide.paths[0],
);

function visibleBlocks(blocks: GuideBlock[]) {
  return blocks.filter((block) => blockVisible(block, props.pathId));
}

function stepBadge(sectionId: string) {
  const items = sectionChecklistItems(props.guide, sectionId, props.pathId);
  if (items.length === 0) return "";
  const done = items.filter((item) => props.checked[item.id]).length;
  return `${done}/${items.length}`;
}

function assertNever(block: never): never {
  throw new Error(`Unhandled block: ${JSON.stringify(block)}`);
}
</script>

<template>
  <div class="space-y-14">
    <section
      v-for="section in guide.sections"
      :id="section.id"
      :key="section.id"
      class="scroll-mt-24"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-3">
        <h2 class="font-display text-2xl font-semibold tracking-tight">
          {{ section.title }}
        </h2>
        <span
          v-if="stepBadge(section.id)"
          class="text-sm text-[var(--muted)]"
        >
          {{ stepBadge(section.id) }} tamam
        </span>
      </div>
      <p v-if="section.caption" class="mt-2 text-sm text-[var(--muted)]">
        {{ section.caption }}
      </p>
      <div class="mt-5 space-y-5">
        <template v-for="(block, index) in visibleBlocks(section.blocks)" :key="`${section.id}-${index}`">
          <p v-if="block.type === 'prose'" class="guide-prose">
            {{ block.text }}
          </p>
          <GuideChecklist
            v-else-if="block.type === 'checklist'"
            :items="block.items"
            :path-id="pathId"
            :checked="checked"
            @toggle="emit('toggle', $event)"
          />
          <CopyBlock
            v-else-if="block.type === 'code'"
            :code="block.code"
            :filename="block.filename"
          />
          <div v-else-if="block.type === 'table'" class="max-w-full overflow-x-auto">
            <table class="w-full min-w-[36rem] border-collapse text-left text-sm">
              <thead>
                <tr class="border-b border-[var(--line)]">
                  <th
                    v-for="column in block.columns"
                    :key="column"
                    class="px-3 py-2 font-medium"
                  >
                    {{ column }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, rowIndex) in block.rows"
                  :key="rowIndex"
                  class="border-b border-[var(--line)] align-top"
                >
                  <td
                    v-for="(cell, cellIndex) in row"
                    :key="cellIndex"
                    class="px-3 py-3"
                  >
                    {{ cell }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <figure v-else-if="block.type === 'image'" class="mx-auto max-w-md">
            <img
              :src="block.src"
              :alt="block.alt"
              :width="block.width"
              :height="block.height"
              class="h-auto w-full"
            >
            <figcaption class="mt-3 text-sm text-[var(--muted)]">
              {{ block.caption }}
            </figcaption>
          </figure>
          <dl v-else-if="block.type === 'glossary'" class="space-y-4">
            <div v-for="item in block.items" :key="item.term">
              <dt class="font-medium">{{ item.term }}</dt>
              <dd class="mt-1 text-[var(--muted)]">{{ item.definition }}</dd>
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
            class="grid gap-3"
          >
            <div
              v-for="row in selectedPath.summary"
              :key="row.label"
              class="rounded-lg bg-[var(--panel)] px-4 py-3"
            >
              <dt class="text-sm text-[var(--muted)]">{{ row.label }}</dt>
              <dd class="mt-1">{{ row.value }}</dd>
            </div>
          </dl>
          <template v-else-if="block.type === 'calculator' || block.type === 'pathSummary'" />
          <template v-else>
            {{ assertNever(block) }}
          </template>
        </template>
      </div>
    </section>
  </div>
</template>
