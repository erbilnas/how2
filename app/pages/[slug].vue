<script setup lang="ts">
import { getGuide } from "../../data/guides";

const route = useRoute();
const slug = computed(() => String(route.params.slug || ""));
const guide = computed(() => getGuide(slug.value));

if (!guide.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Sayfa bulunamadı",
  });
}

const current = guide.value;
const progress = useGuideProgress(current);
const config = useRuntimeConfig();
const pageUrl = `${config.public.siteUrl}/${current.slug}`;

useSeoMeta({
  title: current.title,
  description: current.description,
  ogTitle: current.title,
  ogDescription: current.summary,
  ogType: "article",
  ogUrl: pageUrl,
  ogImage: `${config.public.siteUrl}/images/jellyfin-nzb-akis.png`,
  twitterCard: "summary_large_image",
});

const toc = current.sections.map((section) => ({
  id: section.id,
  title: section.title,
}));
</script>

<template>
  <article v-if="guide">
    <p class="text-sm text-[var(--muted)]">
      <NuxtLink to="/" class="hover:text-[var(--ink)]">how2</NuxtLink>
      <span> / {{ guide.slug }}</span>
    </p>
    <h1 class="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight">
      {{ guide.title }}
    </h1>
    <p class="guide-prose mt-4 max-w-3xl text-[var(--muted)]">
      {{ guide.summary }}
    </p>
    <p class="mt-2 text-sm text-[var(--muted)]">{{ guide.updatedLabel }}</p>

    <div class="mt-8 space-y-5">
      <PathSelector
        :paths="guide.paths"
        :model-value="progress.pathId.value"
        @update:model-value="progress.setPath"
      />
      <GuideProgress
        :done="progress.doneCount.value"
        :total="progress.totalCount.value"
        :reset-armed="progress.resetArmed.value"
        @reset="progress.requestReset"
        @confirm="progress.confirmReset"
        @cancel="progress.cancelReset"
      />
    </div>

    <div class="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside class="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <GuideToc :items="toc" />
      </aside>
      <div class="min-w-0">
        <GuideRenderer
          :guide="guide"
          :path-id="progress.pathId.value"
          :checked="progress.checked.value"
          @toggle="progress.toggleItem"
          @update:path-id="progress.setPath"
        />
      </div>
    </div>
  </article>
</template>
