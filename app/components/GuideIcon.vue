<script setup lang="ts">
import {
  BookOpen,
  CircleCheck,
  Clapperboard,
  Clock,
  Compass,
  Download,
  Folder,
  Library,
  Lightbulb,
  ListChecks,
  MonitorPlay,
  Search,
  Settings,
} from "lucide-vue-next";

const props = defineProps<{
  name?: string;
  size?: number;
}>();

const icons = {
  book: BookOpen,
  check: CircleCheck,
  film: Clapperboard,
  clock: Clock,
  download: Download,
  folder: Folder,
  library: Library,
  tip: Lightbulb,
  list: ListChecks,
  play: MonitorPlay,
  search: Search,
  settings: Settings,
  why: Compass,
} as const;

const icon = computed(() => {
  const key = props.name as keyof typeof icons | undefined;
  if (key && key in icons) return icons[key];
  return ListChecks;
});
</script>

<template>
  <component :is="icon" :size="size ?? 18" :stroke-width="1.75" aria-hidden="true" />
</template>
