<script setup lang="ts">
import type { Guide, PathId } from "../../data/guides/types";
import { sectionChecklistItems } from "../../lib/guides";

const props = defineProps<{
  guide: Guide;
  pathId: PathId;
  checked: Record<string, boolean>;
}>();

const emit = defineEmits<{
  toggle: [id: string];
  toggleSection: [sectionId: string];
  "update:pathId": [value: PathId];
}>();

function sectionItems(sectionId: string) {
  return sectionChecklistItems(props.guide, sectionId, props.pathId);
}

function stepDone(sectionId: string) {
  return sectionItems(sectionId).filter((item) => props.checked[item.id]).length;
}

function stepTotal(sectionId: string) {
  return sectionItems(sectionId).length;
}

function isStepSection(section: Guide["sections"][number]) {
  return section.stepNumber != null || sectionItems(section.id).length > 0;
}
</script>

<template>
  <div class="space-y-14">
    <section
      v-for="section in guide.sections"
      :id="section.id"
      :key="section.id"
      class="scroll-mt-36"
    >
      <GuideStepCard
        v-if="isStepSection(section)"
        :title="section.title"
        :step-number="section.stepNumber"
        :icon="section.icon"
        :estimated-minutes="section.estimatedMinutes"
        :done="stepDone(section.id)"
        :total="stepTotal(section.id)"
        :complete="stepTotal(section.id) > 0 && stepDone(section.id) === stepTotal(section.id)"
        :tip="section.tip"
        :why="section.why"
        :glossary="guide.glossary"
        @toggle-complete="emit('toggleSection', section.id)"
      >
        <p v-if="section.caption" class="mb-4 text-sm text-[var(--ink-secondary)]">
          <GuideRichText :text="section.caption" :glossary="guide.glossary" />
        </p>
        <GuideBlocks
          :guide="guide"
          :blocks="section.blocks"
          :path-id="pathId"
          :checked="checked"
          :section-id="section.id"
          @toggle="emit('toggle', $event)"
          @update:path-id="emit('update:pathId', $event)"
        />
      </GuideStepCard>

      <div v-else class="guide-section-card">
        <div class="flex flex-wrap items-baseline justify-between gap-3">
          <h2 class="text-2xl font-bold tracking-tight">
            {{ section.title }}
          </h2>
        </div>
        <p v-if="section.caption" class="mt-2 text-sm text-[var(--ink-secondary)]">
          <GuideRichText :text="section.caption" :glossary="guide.glossary" />
        </p>
        <div v-if="section.tip || section.why" class="mt-4 space-y-3">
          <GuideCallout
            v-if="section.tip"
            kind="tip"
            :text="section.tip"
            :glossary="guide.glossary"
          />
          <GuideCallout
            v-if="section.why"
            kind="why"
            :text="section.why"
            :glossary="guide.glossary"
          />
        </div>
        <div class="mt-5">
          <GuideBlocks
            :guide="guide"
            :blocks="section.blocks"
            :path-id="pathId"
            :checked="checked"
            :section-id="section.id"
            @toggle="emit('toggle', $event)"
            @update:path-id="emit('update:pathId', $event)"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.guide-section-card {
  border: 1px solid var(--border);
  border-radius: 1rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
  padding: 1.3rem 1.2rem 1.4rem;
}
</style>

