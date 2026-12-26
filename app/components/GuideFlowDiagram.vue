<script setup lang="ts">
import { ChevronRight } from "lucide-vue-next";
import type { FlowNode } from "../../data/guides/types";
import { initialFlowSelection, selectFlowNode } from "../../lib/flow";

const props = defineProps<{
  nodes: FlowNode[];
  caption?: string;
}>();

const selectedId = ref(initialFlowSelection(props.nodes));
const selected = computed(() => selectFlowNode(props.nodes, selectedId.value ?? ""));

function select(id: string) {
  selectedId.value = id;
}

watch(
  () => props.nodes,
  (nodes) => {
    selectedId.value = initialFlowSelection(nodes);
  },
);
</script>

<template>
  <div class="guide-flow max-w-full">
    <ol class="guide-flow-track">
      <li
        v-for="(node, index) in nodes"
        :key="node.id"
        class="guide-flow-item"
      >
        <button
          type="button"
          class="guide-flow-node"
          :class="{ 'is-selected': selectedId === node.id }"
          :aria-pressed="selectedId === node.id"
          @click="select(node.id)"
        >
          <span class="guide-flow-index">{{ index + 1 }}</span>
          <span class="guide-flow-title">{{ node.title }}</span>
          <span v-if="node.badge" class="guide-flow-badge">{{ node.badge }}</span>
        </button>
        <ChevronRight
          v-if="index < nodes.length - 1"
          class="guide-flow-arrow"
          :size="16"
          :stroke-width="1.75"
          aria-hidden="true"
        />
      </li>
    </ol>
    <div v-if="selected" class="guide-flow-panel">
      <p class="font-medium">{{ selected.title }}</p>
      <p class="mt-2 text-[var(--muted)]">{{ selected.explanation }}</p>
      <p v-if="selected.badge" class="mt-2 text-sm text-[var(--muted)]">
        {{ selected.badge }}
      </p>
    </div>
    <p v-if="caption" class="mt-3 text-sm text-[var(--muted)]">{{ caption }}</p>
  </div>
</template>

<style scoped>
.guide-flow,
.guide-flow-track,
.guide-flow-item,
.guide-flow-node {
  min-width: 0;
  max-width: 100%;
}

.guide-flow-track {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.guide-flow-item {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.guide-flow-node {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-width: 0;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  background: var(--panel);
  color: inherit;
  text-align: left;
}

.guide-flow-node.is-selected {
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, var(--panel));
}

.guide-flow-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 999px;
  background: var(--paper);
  font-size: 0.75rem;
  font-weight: 600;
}

.guide-flow-title {
  font-weight: 600;
}

.guide-flow-badge {
  font-size: 0.75rem;
  color: var(--muted);
}

.guide-flow-arrow {
  display: none;
  color: var(--muted);
}

.guide-flow-panel {
  margin-top: 0.85rem;
  padding: 0.9rem 1rem;
  border-radius: 0.75rem;
  background: var(--panel);
}

@media (min-width: 768px) {
  .guide-flow-track {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.55rem 1.4rem;
  }

  .guide-flow-item {
    position: relative;
  }

  .guide-flow-node {
    min-height: 5.4rem;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
  }

  .guide-flow-arrow {
    display: block;
    position: absolute;
    top: 50%;
    right: -1rem;
    translate: 0 -50%;
  }

  .guide-flow-item:nth-child(4n) .guide-flow-arrow,
  .guide-flow-item:last-child .guide-flow-arrow {
    display: none;
  }
}

@media (min-width: 1180px) {
  .guide-flow-track {
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 0.4rem 1.15rem;
  }

  .guide-flow-item:nth-child(4n) .guide-flow-arrow {
    display: block;
  }
}
</style>
