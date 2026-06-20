// export default (() => ({
//   legacy: false,
//   fallbackLocale: 'fr',
//   // supprimer tous les warnings de traduction manquante ou de traduction de repli
//   fallbackWarn: false,
//   missingWarn: false,
// }))
import { createI18n } from 'vue-i18n'
import fr from './locales/fr.json'
import en from './locales/en.json'

export default defineI18nConfig(() => ({
  legacy: false,
  locale: 'fr',
  messages: {
    fr,
    en
  },
  // flatJson: true,
  // supprimer tous les warnings de traduction manquante ou de traduction de repli
  fallbackWarn: false,
  missingWarn: false
}))

