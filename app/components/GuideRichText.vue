<script setup lang="ts">
import type { GlossaryTerm } from "../../data/guides/types";
import { tokenizeGlossary } from "../../lib/glossary";

const props = defineProps<{
  text: string;
  glossary?: GlossaryTerm[];
}>();

const tokens = computed(() => tokenizeGlossary(props.text, props.glossary ?? []));
</script>

<template>
  <span>
    <template v-for="(token, index) in tokens" :key="`${index}-${token.value}`">
      <GuideTermTooltip
        v-if="token.type === 'term'"
        :term="token.value"
        :definition="token.definition"
      />
      <template v-else>{{ token.value }}</template>
    </template>
  </span>
</template>
