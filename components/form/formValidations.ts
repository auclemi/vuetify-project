import * as yup from 'yup'

/**
 * Applique les règles déclarées dans le JSON
 * Exemple : "required|min:3|max:10"
 */
function applyRulesToYup(schema: any, rules: any) {
  // Sécurisation : si rules n'est pas une string → on ignore
  if (!rules || typeof rules !== 'string') {
    return schema
  }

  const ruleList = rules.split('|')

  for (const rule of ruleList) {
    if (rule === 'required') {
      schema = schema.required('Ce champ est obligatoire')
    } else if (rule.startsWith('min:')) {
      const value = parseInt(rule.split(':')[1], 10)
      schema = schema.min(value, `Minimum ${value} caractères`)
    } else if (rule.startsWith('max:')) {
      const value = parseInt(rule.split(':')[1], 10)
      schema = schema.max(value, `Maximum ${value} caractères`)
    } else if (rule === 'email') {
      schema = schema.email('Adresse email invalide')
    } else if (rule === 'url') {
      schema = schema.url('URL invalide')
    } else if (rule.startsWith('matches:')) {
      const pattern = rule.replace('matches:', '')
      const regex = new RegExp(pattern)
      schema = schema.matches(regex, 'Format invalide')
    }
  }

  return schema
}

/**
 * Construit un schéma Yup complet à partir du schéma JSON
 */
export function buildYupSchema(schemaJson: any) {
  const shape: Record<string, any> = {}

  schemaJson.sections.forEach((section: any) => {
    section.fields.forEach((field: any) => {
      let fieldSchema: any

      // Type de base
      switch (field.type) {
        case 'text':
        case 'email':
        case 'textarea':
        case 'select':
        case 'radio':
          fieldSchema = yup.string()
          break

        case 'file':
          fieldSchema = yup.mixed()
          break
        case 'date':
          fieldSchema = yup
            .mixed()
            .nullable()
            .test('invalid-date', 'Date invalide', (value, ctx) => {
              // value = null → soit champ vide, soit date invalide
              // ctx.originalValue = ce que Vuetify a reçu AVANT parsing

              const raw = ctx.originalValue

              // Si l'utilisateur n'a rien tapé → OK
              if (raw === '' || raw === null || raw === undefined) {
                return true
              }

              // Si Vuetify renvoie null mais l'utilisateur a tapé quelque chose → date invalide
              if (value === null && typeof raw === 'string' && raw.trim() !== '') {
                return false
              }

              // Si value est un vrai Date → OK
              return value instanceof Date && !isNaN(value.getTime())
            })
          break

        default:
          fieldSchema = yup.mixed()
      }

      // Application des règles
      fieldSchema = applyRulesToYup(fieldSchema, field.rules)

      shape[field.name] = fieldSchema
    })
  })

  return yup.object().shape(shape)
}
