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
  <div class="flex min-h-dvh flex-col bg-[var(--canvas)] text-[var(--ink)]">
    <SiteHeader />
    <main class="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-24 sm:px-8">
      <p class="text-sm text-[var(--ink-secondary)]">{{ error?.statusCode || 500 }}</p>
      <h1 class="mt-3 text-3xl font-extrabold tracking-tight">
        {{ title }}
      </h1>
      <p class="mt-4 text-[var(--ink-secondary)]">
        Aradığınız rehber yok ya da adres yanlış yazılmış olabilir.
      </p>
      <button
        type="button"
        class="mt-8 w-fit rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--on-accent)]"
        @click="goHome"
      >
        Ana sayfaya dön
      </button>
    </main>
    <SiteFooter />
  </div>
</template>
