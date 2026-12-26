<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();

const title = computed(() =>
  props.error?.statusCode === 404 ? "Sayfa bulunamadı" : "Bir sorun oluştu",
);

useSeoMeta({
  title: title.value,
  robots: "noindex",
});

function goHome() {
  clearError({ redirect: "/" });
}
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-[var(--paper)] text-[var(--ink)]">
    <SiteHeader />
    <main class="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-24 sm:px-8">
      <p class="text-sm text-[var(--muted)]">{{ error?.statusCode || 500 }}</p>
      <h1 class="font-display mt-3 text-3xl font-semibold tracking-tight">
        {{ title }}
      </h1>
      <p class="mt-4 text-[var(--muted)]">
        Aradığınız rehber yok ya da adres yanlış yazılmış olabilir.
      </p>
      <button
        type="button"
        class="mt-8 w-fit rounded-md bg-[var(--ink)] px-4 py-2.5 text-sm font-medium text-[var(--paper)]"
        @click="goHome"
      >
        Ana sayfaya dön
      </button>
    </main>
    <SiteFooter />
  </div>
</template>
