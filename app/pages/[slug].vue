<script setup lang="ts">
import { getGuide } from "../../data/guides";
import { sectionChecklistItems } from "../../lib/guides";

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

const toc = computed(() =>
  current.sections.map((section) => {
    const items = sectionChecklistItems(
      current,
      section.id,
      progress.pathId.value,
    );
    const tracked = items.length > 0;
    const complete =
      tracked && items.every((item) => progress.checked.value[item.id]);
    return {
      id: section.id,
      title: section.title,
      tracked,
      complete: progress.hydrated.value ? complete : false,
    };
  }),
);
</script>

<template>
  <article v-if="guide">
    <div class="guide-progress-sticky">
      <GuideProgressBar
        :done="progress.doneCount.value"
        :total="progress.totalCount.value"
        :remaining-minutes="progress.remaining.value"
        :completed-steps="progress.doneSteps.value"
        :total-steps="progress.totalSteps.value"
        :hydrated="progress.hydrated.value"
        :reset-armed="progress.resetArmed.value"
        @reset="progress.requestReset"
        @confirm="progress.confirmReset"
        @cancel="progress.cancelReset"
      />
    </div>

    <p class="mt-8 text-sm text-[var(--ink-secondary)]">
      <NuxtLink to="/" class="hover:text-[var(--ink)]">how2</NuxtLink>
      <span> / {{ guide.slug }}</span>
    </p>
    <h1 class="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight">
      {{ guide.title }}
    </h1>
    <p class="guide-prose mt-4 max-w-3xl text-[var(--ink-secondary)]">
      {{ guide.summary }}
    </p>
    <p class="mt-2 text-sm text-[var(--ink-muted)]">{{ guide.updatedLabel }}</p>

    <div class="mt-8">
      <PathSelector
        :paths="guide.paths"
        :model-value="progress.pathId.value"
        @update:model-value="progress.setPath"
      />
    </div>

    <div class="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
      <aside class="min-w-0 lg:sticky lg:top-36 lg:self-start">
        <GuideToc :items="toc" />
      </aside>
      <div class="min-w-0">
        <GuideRenderer
          :guide="guide"
          :path-id="progress.pathId.value"
          :checked="progress.checked.value"
          @toggle="progress.toggleItem"
          @toggle-section="progress.toggleSection"
          @update:path-id="progress.setPath"
        />
      </div>
    </div>
  </article>
</template>
