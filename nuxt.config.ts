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
        { name: "theme-color", content: "#faf9f6" },
        { name: "color-scheme", content: "light dark" },
      ],
      link: [
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        {
          rel: "preload",
          href: "/fonts/plus-jakarta-sans-latin.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "anonymous",
        },
        {
          rel: "preload",
          href: "/fonts/plus-jakarta-sans-latin-ext.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "anonymous",
        },
      ],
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
