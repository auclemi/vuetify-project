import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

import fr from '~/i18n/locales/vuetify-fr.json'
import en from '~/i18n/locales/vuetify-en.json'

export default defineNuxtPlugin(nuxtApp => {
  const i18n = nuxtApp.$i18n

  const vuetify = createVuetify({
    components,
    directives,

    icons: {
      defaultSet: 'mdi'
    },

    locale: {
      // @ts-ignore
      locale: i18n.locale.value,
      messages: { fr, en }
    },

    theme: {
      defaultTheme: 'dark',

      themes: {
        light: {
          dark: false,
          colors: {
            background: '#FFFFFF',
            surface: '#FFFFFF',
            primary: '#1976D2',
            secondary: '#03DAC6',
            accent: '#82B1FF',
            success: '#4CAF50',
            info: '#2196F3',
            warning: '#FB8C00',
            error: '#FF5252',
            'on-primary': '#FFFFFF',
            'on-background': '#1A1A1A',
            'on-surface': '#1A1A1A'
          },
          variables: {
            'border-radius-root': '8px',
            'border-color': '#E0E0E0',
            'medium-emphasis-opacity': 0.7
          }
        },

        dark: {
          dark: true,
          colors: {
            background: '#121212',
            surface: '#1E1E1E',
            primary: '#90CAF9',
            secondary: '#03DAC6',
            accent: '#FF4081',
            success: '#4CAF50',
            info: '#2196F3',
            warning: '#FB8C00',
            error: '#FF5252',
            'on-primary': '#000000',
            'on-background': '#FFFFFF',
            'on-surface': '#FFFFFF'
          },
          variables: {
            'border-radius-root': '8px',
            'border-color': '#333333',
            'medium-emphasis-opacity': 0.6
          }
        }
      }
    }
  })

  nuxtApp.hook('i18n:localeSwitched', ({ newLocale }) => {
    vuetify.locale.current.value = newLocale
  })

  nuxtApp.vueApp.use(vuetify)
})
