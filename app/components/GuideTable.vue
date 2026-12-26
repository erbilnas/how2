<script setup lang="ts">
import {
  TABLE_SCROLL_NARROW_MQ,
  showTableLeftFade,
  showTableRightFade,
  showTableScrollCue,
  tableScrollState,
} from "../../lib/table-scroll";

defineProps<{
  columns: string[];
  rows: string[][];
}>();

const cueId = useId();
const scroller = ref<HTMLElement | null>(null);
const inner = ref<HTMLElement | null>(null);

const overflow = ref(false);
const atStart = ref(true);
const atEnd = ref(true);
const isNarrow = ref(false);

const scrollState = computed(() => ({
  overflow: overflow.value,
  atStart: atStart.value,
  atEnd: atEnd.value,
}));

const rightFade = computed(() => showTableRightFade(scrollState.value));
const leftFade = computed(() => showTableLeftFade(scrollState.value));
const cueVisible = computed(() =>
  showTableScrollCue(scrollState.value, isNarrow.value),
);

function measure() {
  const el = scroller.value;
  if (!el) return;
  const next = tableScrollState({
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
    scrollLeft: el.scrollLeft,
  });
  overflow.value = next.overflow;
  atStart.value = next.atStart;
  atEnd.value = next.atEnd;
  isNarrow.value = window.matchMedia(TABLE_SCROLL_NARROW_MQ).matches;
}

let resizeObserver: ResizeObserver | undefined;
let mediaQuery: MediaQueryList | undefined;

onMounted(() => {
  measure();
  window.addEventListener("resize", measure);
  mediaQuery = window.matchMedia(TABLE_SCROLL_NARROW_MQ);
  mediaQuery.addEventListener("change", measure);
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => measure());
    if (scroller.value) resizeObserver.observe(scroller.value);
    if (inner.value) resizeObserver.observe(inner.value);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", measure);
  mediaQuery?.removeEventListener("change", measure);
  resizeObserver?.disconnect();
});
</script>

<template>
  <div class="guide-table max-w-full">
    <div class="guide-table-frame relative max-w-full">
      <div
        ref="scroller"
        class="guide-table-scroller max-w-full overflow-x-auto"
        tabindex="0"
        role="region"
        aria-label="Yatay kaydırılabilir tablo"
        :aria-describedby="cueVisible ? cueId : undefined"
        @scroll.passive="measure"
      >
        <div ref="inner" class="inline-block min-w-full align-top">
          <table class="w-full min-w-[36rem] border-collapse text-left text-sm">
            <thead>
              <tr>
                <th
                  v-for="column in columns"
                  :key="column"
                  class="px-4 py-3 font-semibold"
                >
                  {{ column }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(row, rowIndex) in rows"
                :key="rowIndex"
                class="align-top"
              >
                <td
                  v-for="(cell, cellIndex) in row"
                  :key="cellIndex"
                  class="px-4 py-3.5"
                >
                  {{ cell }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div
        v-show="leftFade"
        class="guide-table-fade guide-table-fade-left"
        aria-hidden="true"
      />
      <div
        v-show="rightFade"
        class="guide-table-fade guide-table-fade-right"
        aria-hidden="true"
      />
    </div>
    <p
      v-show="cueVisible"
      :id="cueId"
      class="guide-table-cue mt-2 flex items-center gap-1.5 text-sm text-[var(--ink-secondary)]"
    >
      <span>Sağa kaydır</span>
      <svg
        class="guide-table-cue-arrow"
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2.5 7h8.2M7.6 3.8 11.2 7 7.6 10.2"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </p>
  </div>
</template>

<style scoped>
.guide-table-frame {
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 0.95rem;
  background: var(--surface);
}

.guide-table-scroller {
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
}

.guide-table-scroller:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

thead tr {
  background: var(--surface-muted);
  border-bottom: 1px solid var(--border);
}

tbody tr + tr {
  border-top: 1px solid var(--border);
}

.guide-table-fade {
  pointer-events: none;
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2.25rem;
}

.guide-table-fade-right {
  right: 0;
  background: linear-gradient(to right, transparent, var(--surface));
}

.guide-table-fade-left {
  left: 0;
  background: linear-gradient(to left, transparent, var(--surface));
}

.guide-table-cue-arrow {
  flex-shrink: 0;
}
</style>
