// https://nuxt.com/docs/api/configuration/nuxt-config
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  srcDir: 'client/',
  serverDir: 'server/',
  compatibilityDate: '2026-06-12',
  devtools: { enabled: true },

  // ssr: false,
  modules: [
    '@nuxt/fonts',
    ['vuetify-nuxt-module', {
      moduleOptions: {
        styles: { configFile: 'assets/styles/settings.scss' },

        ssrClientHints: {
          reloadOnFirstRequest: false,
          viewportSize: true,
          prefersColorScheme: true,
          prefersReducedMotion: true,

          prefersColorSchemeOptions: {
            useBrowserThemeOnly: false,
          },
        },
      },
      vuetifyOptions: {
        theme: {
          // default 'system' requires `ssr: false` to avoid hydration warnings
          defaultTheme: 'dark',

          themes: {
            light: {},
            dark: {},
          },
        },
      },
    }],
    ['@nuxt/eslint', {
      config: {
        import: {
          package: 'eslint-plugin-import-lite',
        },
      },
    }],
    '@nuxtjs/i18n',
  ],

  // @ts-ignore: 'i18n' is added by @nuxtjs/i18n module
  i18n: {
    strategy: 'prefix_except_default',
    locales: [
      { code: 'en', name: 'English', file: 'en.json' },
      { code: 'fr', name: 'Français', file: 'fr.json' }
    ],
    defaultLocale: 'fr'
  }
})