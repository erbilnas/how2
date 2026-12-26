<script setup lang="ts">
import { ChevronDown, ChevronRight } from "lucide-vue-next";
import type { FlowNode } from "../../data/guides/types";
import { flowNodeIndex, initialFlowSelection, selectFlowNode } from "../../lib/flow";

const props = defineProps<{
  nodes: FlowNode[];
  caption?: string;
}>();

const selectedId = ref(initialFlowSelection(props.nodes));
const selected = computed(() => selectFlowNode(props.nodes, selectedId.value ?? ""));
const selectedIndex = computed(() =>
  selectedId.value ? flowNodeIndex(props.nodes, selectedId.value) : -1,
);

const nodeIcons: Record<string, string> = {
  ombi: "search",
  arr: "film",
  search: "search",
  nzbget: "download",
  library: "library",
  jellyfin: "play",
  infuse: "play",
  tesla: "car",
  teslamate: "settings",
  postgres: "database",
  grafana: "library",
  browser: "phone",
  mqtt: "radio",
  devices: "wifi",
  network: "radio",
  hass: "home",
  automations: "play",
  phone: "phone",
  remote: "key",
};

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
          <span class="guide-flow-head">
            <span class="guide-flow-index">{{ index + 1 }}</span>
            <span class="guide-flow-icon">
              <GuideIcon :name="nodeIcons[node.id]" :size="16" />
            </span>
          </span>
          <span class="guide-flow-copy">
            <span class="guide-flow-title">{{ node.title }}</span>
            <span
              class="guide-flow-badge"
              :class="{ 'is-empty': !node.badge }"
            >
              {{ node.badge || "\u00a0" }}
            </span>
          </span>
        </button>
        <ChevronRight
          v-if="index < nodes.length - 1"
          class="guide-flow-arrow guide-flow-arrow-x"
          :size="16"
          :stroke-width="2"
          aria-hidden="true"
        />
        <ChevronDown
          v-if="index < nodes.length - 1"
          class="guide-flow-arrow guide-flow-arrow-y"
          :size="16"
          :stroke-width="2"
          aria-hidden="true"
        />
      </li>
    </ol>
    <div v-if="selected" class="guide-flow-panel">
      <p class="guide-flow-panel-kicker">
        {{ selectedIndex + 1 }} / {{ nodes.length }}
      </p>
      <p class="font-bold">{{ selected.title }}</p>
      <p class="mt-2 text-[var(--ink-secondary)]">{{ selected.explanation }}</p>
      <p v-if="selected.badge" class="mt-2 text-sm text-[var(--ink-secondary)]">
        {{ selected.badge }}
      </p>
    </div>
    <p v-if="caption" class="mt-3 text-sm text-[var(--ink-secondary)]">{{ caption }}</p>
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

.guide-flow {
  container-type: inline-size;
  border: 1px solid var(--border);
  border-radius: 1.15rem;
  background: var(--surface-muted);
  padding: 1rem;
}

.guide-flow-track {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.15rem;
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
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  height: 100%;
  min-height: 4.15rem;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--border);
  border-radius: 0.85rem;
  background: var(--surface);
  color: inherit;
  text-align: left;
  box-shadow: 0 2px 0 var(--border);
}

.guide-flow-node.is-selected {
  border-color: var(--accent);
  background: var(--accent-soft);
  box-shadow:
    0 0 0 3px color-mix(in srgb, var(--accent) 28%, transparent),
    0 3px 0 var(--accent-border);
}

.guide-flow-head {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.4rem;
}

.guide-flow-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.55rem;
  height: 1.55rem;
  border-radius: 999px;
  background: var(--accent);
  color: var(--on-accent);
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 600;
}

.guide-flow-icon {
  display: inline-flex;
  color: var(--accent-ink);
}

.guide-flow-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  gap: 0.15rem;
}

.guide-flow-title {
  font-weight: 700;
  line-height: 1.25;
}

.guide-flow-badge {
  min-height: 1.05rem;
  font-size: 0.75rem;
  line-height: 1.05rem;
  color: var(--ink-secondary);
}

.guide-flow-badge.is-empty {
  display: none;
}

.guide-flow-arrow {
  display: none;
  color: var(--accent-ink);
}

.guide-flow-arrow-y {
  display: block;
  align-self: center;
  margin: 0.1rem 0;
}

.guide-flow-panel {
  margin-top: 0.95rem;
  padding: 1rem 1.05rem;
  border: 1px solid var(--accent-border);
  border-radius: 0.9rem;
  background: var(--accent-soft);
}

.guide-flow-panel-kicker {
  margin-bottom: 0.25rem;
  color: var(--accent-ink);
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 0.75rem;
  font-weight: 600;
}

@container (min-width: 640px) {
  .guide-flow-track {
    flex-flow: row wrap;
    justify-content: center;
    align-items: stretch;
    gap: 0.85rem 1.7rem;
  }

  .guide-flow-item {
    position: relative;
    flex: 0 0 calc((100% - 1.7rem) / 2);
    width: calc((100% - 1.7rem) / 2);
  }

  .guide-flow-node {
    min-height: 6.35rem;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    gap: 0.55rem;
    padding: 0.8rem 0.8rem 0.75rem;
  }

  .guide-flow-head {
    justify-content: space-between;
    width: 100%;
  }

  .guide-flow-title {
    min-height: 2.5em;
  }

  .guide-flow-badge.is-empty {
    display: block;
    visibility: hidden;
  }

  .guide-flow-arrow-y {
    display: none;
  }

  .guide-flow-arrow-x {
    display: block;
    position: absolute;
    top: 50%;
    right: -0.85rem;
    translate: 50% -50%;
  }

  .guide-flow-item:nth-child(2n) .guide-flow-arrow-x,
  .guide-flow-item:last-child .guide-flow-arrow-x {
    display: none;
  }
}

@container (min-width: 720px) {
  .guide-flow-item {
    flex-basis: calc((100% - 5.1rem) / 4);
    width: calc((100% - 5.1rem) / 4);
  }

  .guide-flow-item:nth-child(2n) .guide-flow-arrow-x {
    display: block;
  }

  .guide-flow-item:nth-child(4n) .guide-flow-arrow-x,
  .guide-flow-item:last-child .guide-flow-arrow-x {
    display: none;
  }
}
</style>
