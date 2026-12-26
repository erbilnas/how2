<script setup lang="ts">
import {
  BookOpen,
  Car,
  CircleCheck,
  Clapperboard,
  Clock,
  Compass,
  Database,
  Download,
  Folder,
  House,
  KeyRound,
  Library,
  Lightbulb,
  ListChecks,
  MonitorPlay,
  Radio,
  Search,
  Settings,
  Smartphone,
  Wifi,
} from "lucide-vue-next";

const props = defineProps<{
  name?: string;
  size?: number;
}>();

const icons = {
  book: BookOpen,
  car: Car,
  check: CircleCheck,
  database: Database,
  film: Clapperboard,
  clock: Clock,
  download: Download,
  folder: Folder,
  home: House,
  key: KeyRound,
  library: Library,
  radio: Radio,
  tip: Lightbulb,
  list: ListChecks,
  play: MonitorPlay,
  search: Search,
  settings: Settings,
  phone: Smartphone,
  wifi: Wifi,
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
