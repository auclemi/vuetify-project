import * as yup from 'yup'
import type { FormSchema } from '~/components/form/form-schema'

type YupStringSchema = yup.StringSchema<string | null | undefined>
/**
 * Applies JSON‑declared validation rules to a Yup string schema.
 *
 * @param schema - The base Yup string schema to extend
 * @param rules - A pipe‑separated rule string (e.g. "required|min:3|max:10")
 * @param t - Translation function for error messages
 * @returns A new Yup schema with the applied rules
 */

function applyRulesToYup(schema: YupStringSchema,
  rules: string | undefined,
  t: any) {
  if (!rules || typeof rules !== 'string') return schema

  const ruleList = rules.split('|')

  for (const rule of ruleList) {
    if (rule === 'required') {
      schema = schema.required(t('form.error.required'))
      continue
    }

    if (rule.startsWith('min:')) {
      const value = Number(rule.split(':')[1])
      schema = schema.min(value, t('form.error.min-chars', [value]))
      continue
    }

    if (rule.startsWith('max:')) {
      const value = Number(rule.split(':')[1])
      schema = schema.max(value, t('form.error.max-chars', [value]))
      continue
    }

    if (rule === 'email') {
      schema = schema.email(t('form.error.email'))
      continue
    }

    if (rule.startsWith('regex:')) {
      const pattern = rule.slice(6)
      schema = schema.matches(new RegExp(pattern), t('form.error.regex'))
      continue
    }
  }

  return schema
}

/**
 * Construit un schéma Yup complet à partir du schéma JSON
 */
export function buildYupSchema(schemaJson: FormSchema, t: any): YupStringSchema {
  const shape: Record<string, any> = {}

  schemaJson.sections.forEach(section => {
    section.fields.forEach(field => {
      let fieldSchema: any

      // 1) TYPE DE BASE
      switch (field.type) {
        case 'text':
        case 'email':
        case 'radio':
        case 'select': {
          // 1) Schéma de base
          fieldSchema = yup
            .string()
            .nullable()
            .transform((value, originalValue) => {
              if (Array.isArray(originalValue)) {
                if (originalValue.length === 0) return ''
                const firstValue = originalValue[0]
                return firstValue === undefined || firstValue === null ? '' : firstValue
              }
              return value
            })

          // 2) Récupération des règles (IMPORTANT : AVANT applyRulesToYup)
          const rules =
            Array.isArray(field.rules)
              ? field.rules.filter((r): r is string => typeof r === 'string').join('|') || undefined
              : field.rules

          // 3) Application des règles (maintenant rules existe)
          fieldSchema = applyRulesToYup(fieldSchema, rules, t)

          break
        }


        case 'textarea': {
          if (field.multiple) {
            fieldSchema = yup.array().of(yup.string()).nullable()
          } else {
            fieldSchema = yup
              .string()
              .nullable()
              .transform((value, originalValue) => {
                if (Array.isArray(originalValue)) {
                  if (originalValue.length === 0) return ''
                  const firstValue = originalValue[0]
                  return firstValue === undefined || firstValue === null ? '' : firstValue
                }
                return value
              })
          }
          break
        }

        case 'date':
          fieldSchema = yup.string().nullable()
          break
        case 'file':
          if (field.multiple) {
            fieldSchema = yup.array().of(yup.mixed()).nullable()
          } else {
            fieldSchema = yup.mixed().nullable()
          }
          break
        default:
          fieldSchema = yup.string().nullable()
      }

      // 2) APPLICATION DES RÈGLES
      const rules = Array.isArray(field.rules) ? field.rules.filter((rule): rule is string => typeof rule === 'string').join('|') || undefined : field.rules
      fieldSchema = applyRulesToYup(fieldSchema, rules, t)

      // 3) LOGIQUE SPÉCIFIQUE AUX DATES
      if (field.type === 'date') {
        fieldSchema = fieldSchema
          .default('')
          .transform(value => {
            if (value instanceof Date) {
              const y = value.getFullYear()
              const m = String(value.getMonth() + 1).padStart(2, '0')
              const d = String(value.getDate()).padStart(2, '0')
              return `${y}-${m}-${d}`
            }
            if (value === undefined) return ''
            if (value === '') return null
            return value
          })
          .test('valid-date', t('form.error.date-wrong'), value => {
            if (!value) return true
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
            const [y, m, d] = value.split('-').map(Number) as [number, number, number]
            const date = new Date(y, m - 1, d)
            return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
          })
      }


      // 4) AJOUT AU SHAPE
      shape[field.name] = fieldSchema
    })
  })

  return yup.object().shape(shape)
}
