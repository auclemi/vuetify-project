import { defineNuxtConfig } from 'nuxt/config'
import vuetify from 'vite-plugin-vuetify'

export default defineNuxtConfig({
  compatibilityDate: '2026-06-12',
  devtools: { enabled: true },
  app: {
    head: {
      title: "That's Me – Web Services"
    }
  },
  modules: [
    '@nuxt/fonts',
    '@nuxtjs/i18n',
  ],

  css: [
    'vuetify/styles',
    './styles/vuetify-custom.scss',
  ],

  build: {
    transpile: ['vuetify'],
  },

  vite: {
    plugins: [
      vuetify({
        autoImport: true,
      })
    ],
    define: {
      'process.env.DEBUG': false,
    }
  },

  i18n: {
    strategy: 'prefix_except_default',
    langDir: 'locales/',
    locales: [
      { code: 'fr', name: 'Français', file: 'fr.json' },
      { code: 'en', name: 'English', file: 'en.json' }
    ],
    defaultLocale: 'fr',
    // missingWarn: (key: any) => {
    //   return false
    // },

    // fallbackWarn: (key: any) => {
    //   return false
    // }
  }
})
