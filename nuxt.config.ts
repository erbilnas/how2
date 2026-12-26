export default defineNuxtConfig({
  modules: ["@nuxtjs/tailwindcss", "@nuxtjs/color-mode"],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },

  css: ["~/assets/css/main.css"],

  tailwindcss: {
    cssPath: "~/assets/css/main.css",
  },

  colorMode: {
    classSuffix: "",
    preference: "system",
    fallback: "light",
  },

  app: {
    head: {
      title: "how2",
      titleTemplate: "%s",
      htmlAttrs: { lang: "tr" },
      meta: [
        {
          name: "description",
          content:
            "Teknik terimlere boğulmadan, tek tek işaretleyerek tamamlayabileceğin uygulamalı rehberler.",
        },
        { name: "theme-color", content: "#f7f5f2" },
        { name: "color-scheme", content: "light dark" },
      ],
      link: [{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
    },
  },

  runtimeConfig: {
    public: {
      siteUrl: "https://how2.erbilnas.com",
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  nitro: {
    externals: {
      inline: ["shiki"],
    },
  },
});
