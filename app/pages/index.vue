<script setup lang="ts">
import { guides, upcomingGuides } from "../../data/guides";

const config = useRuntimeConfig();
const title = "Adım adım kurulum rehberleri";
const description =
  "Teknik terimlere boğulmadan, tek tek işaretleyerek tamamlayabileceğin uygulamalı rehberler.";

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogUrl: config.public.siteUrl,
  ogImage: `${config.public.siteUrl}/images/jellyfin-nzb-akis.png`,
  twitterCard: "summary_large_image",
});

function guideMinutes(guide: (typeof guides)[number]) {
  return guide.sections.reduce(
    (sum, section) => sum + Math.max(0, section.estimatedMinutes ?? 0),
    0,
  );
}

function guideSteps(guide: (typeof guides)[number]) {
  return guide.sections.filter((section) => section.stepNumber != null).length;
}
</script>

<template>
  <div>
    <section class="home-hero">
      <p class="text-sm font-medium text-[var(--ink-secondary)]">how2.erbilnas.com</p>
      <h1 class="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
        Adım adım kurulum rehberleri
      </h1>
      <p class="guide-prose mt-5 max-w-2xl text-[var(--ink-secondary)]">
        Teknik terimlere boğulmadan, tek tek işaretleyerek tamamlayabileceğin uygulamalı rehberler.
      </p>
    </section>

    <section class="mt-12">
      <h2 class="text-2xl font-bold">Yayındaki rehberler</h2>
      <ul class="live-grid mt-5 grid items-stretch gap-4 md:grid-cols-3">
        <li v-for="guide in guides" :key="guide.slug" class="min-w-0">
          <NuxtLink :to="`/${guide.slug}`" class="guide-card">
            <div class="flex flex-wrap gap-2">
              <span class="pill">Kurulum</span>
              <span class="pill">{{ guideMinutes(guide) }} dk</span>
              <span class="pill">{{ guideSteps(guide) }} adım</span>
            </div>
            <h3 class="mt-4 text-xl font-bold sm:text-2xl">{{ guide.title }}</h3>
            <p class="mt-2 text-[var(--ink-secondary)]">{{ guide.summary }}</p>
            <p class="guide-card-cta">Rehbere başla -></p>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="mt-14">
      <h2 class="text-2xl font-bold">Yakında</h2>
      <p class="mt-2 text-sm text-[var(--ink-secondary)]">
        Bu konular planlandı. Henüz açılmadıkları için bağlantı yok.
      </p>
      <ul class="upcoming-grid mt-5 grid max-w-md items-stretch gap-3">
        <li
          v-for="item in upcomingGuides"
          :key="item.slug"
          class="upcoming-card"
        >
          <p class="pill">Yakında</p>
          <h3 class="mt-3 font-semibold">{{ item.title }}</h3>
          <p class="mt-2 text-sm text-[var(--ink-secondary)]">{{ item.summary }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.home-hero {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 1.25rem;
  background:
    radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--ink) 10%, transparent) 1px, transparent 0)
      0 0 / 18px 18px,
    var(--surface);
  box-shadow: var(--shadow-card);
  padding: 2rem 1.35rem 2.15rem;
}

@media (min-width: 640px) {
  .home-hero {
    padding: 2.6rem 2.2rem 2.7rem;
  }
}

.guide-card {
  display: flex;
  height: 100%;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 1rem;
  background: var(--surface);
  padding: 1.4rem 1.35rem 1.45rem;
  box-shadow: var(--shadow-card);
  transition:
    transform 160ms ease,
    border-color 160ms ease,
    box-shadow 160ms ease;
}

.guide-card h3 {
  min-height: 2.6em;
}

.guide-card:hover {
  transform: translateY(-3px);
  border-color: var(--accent);
  box-shadow: var(--shadow-float);
}

.guide-card-cta {
  margin-top: auto;
  padding-top: 1.1rem;
  color: var(--accent-ink);
  font-weight: 700;
}

.upcoming-card {
  display: flex;
  height: 100%;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 1rem;
  background: var(--surface);
  padding: 1.1rem 1.05rem 1.15rem;
  box-shadow: var(--shadow-card);
}

.upcoming-card h3 {
  min-height: 1.5em;
}
</style>
