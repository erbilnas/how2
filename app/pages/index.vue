<script setup lang="ts">
import { guides, upcomingGuides } from "../../data/guides";

const config = useRuntimeConfig();
const title = "how2: kendi sunucu rehberleri";
const description =
  "Kendi sunucunuzu kurmak için sade, etkileşimli rehberler. İlk rehber: Jellyfin + NZB.";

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
</script>

<template>
  <div>
    <p class="text-sm text-[var(--muted)]">how2.erbilnas.com</p>
    <h1 class="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
      Kendi sunucunuzu kurmak için sade rehberler
    </h1>
    <p class="guide-prose mt-5 max-w-2xl text-[var(--muted)]">
      Her rehberde yol seçici, kalıcı kontrol listesi, kopyalanabilir ayarlar ve maliyet hesabı var.
      Teknik geçmişiniz olmasa da adım adım ilerleyebilirsiniz.
    </p>

    <section class="mt-12">
      <h2 class="font-display text-2xl font-semibold">Yayındaki rehberler</h2>
      <ul class="mt-5 space-y-4">
        <li v-for="guide in guides" :key="guide.slug">
          <NuxtLink
            :to="`/${guide.slug}`"
            class="block rounded-xl bg-[var(--panel)] px-5 py-5 hover:opacity-90"
          >
            <p class="text-sm text-[var(--muted)]">/{{ guide.slug }}</p>
            <h3 class="font-display mt-1 text-2xl">{{ guide.title }}</h3>
            <p class="mt-2 max-w-2xl text-[var(--muted)]">{{ guide.summary }}</p>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="mt-14">
      <h2 class="font-display text-2xl font-semibold">Yakında</h2>
      <p class="mt-2 text-sm text-[var(--muted)]">
        Bu konular planlandı. Henüz açılmadıkları için bağlantı yok.
      </p>
      <ul class="mt-5 grid gap-3 sm:grid-cols-3">
        <li
          v-for="item in upcomingGuides"
          :key="item.slug"
          class="rounded-xl border border-[var(--line)] px-4 py-4"
        >
          <p class="text-xs text-[var(--muted)]">Yakında</p>
          <h3 class="mt-1 font-medium">{{ item.title }}</h3>
          <p class="mt-2 text-sm text-[var(--muted)]">{{ item.summary }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>
