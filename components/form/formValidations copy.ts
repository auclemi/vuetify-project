import * as yup from 'yup'

/**
 * Applies validation rules declared in the JSON schema.
 * Example: "required|min:3|max:10"
 *
 * This function only handles generic rules that apply to all string-based fields.
 * Type‑specific logic (e.g., date parsing) is handled separately in buildYupSchema().
 */
function applyRulesToYup(schema, rules, t) {
  if (!rules || typeof rules !== "string") return schema

  const ruleList = rules.split("|")

  for (const rule of ruleList) {

    // Required field
    if (rule === "required") {
      schema = schema.required(t("form.error.required"))
      continue
    }

    // Minimum length
    if (rule.startsWith("min:")) {
      const value = Number(rule.split(":")[1])
      schema = schema.min(value, t("form.error.min", { value }))
      continue
    }

    // Maximum length
    if (rule.startsWith("max:")) {
      const value = Number(rule.split(":")[1])
      schema = schema.max(value, t("form.error.max", { value }))
      continue
    }

    // Email format
    if (rule === "email") {
      schema = schema.email(t("form.error.email"))
      continue
    }

    // Regex validation
    if (rule.startsWith("regex:")) {
      const pattern = rule.slice(6)
      schema = schema.matches(new RegExp(pattern), t("form.error.regex"))
      continue
    }
  }

  return schema
}

/**
 * Builds a complete Yup validation schema from the dynamic JSON form schema.
 *
 * Each field is converted into a Yup schema based on:
 * - its type (text, date, email, etc.)
 * - its validation rules (required, min, max, regex…)
 * - type‑specific logic (e.g., date parsing and validation)
 *
 * The final result is a Yup object schema ready to be used by VeeValidate.
 */
export function buildYupSchema(schemaJson, t) {
  const shape = {}

  schemaJson.sections.forEach(section => {
    section.fields.forEach(field => {

      let fieldSchema

      /**
       * 1) Base type
       * All fields start as string() + nullable().
       * Nullable is important because some transforms return null.
       */
      switch (field.type) {
        case "date":
          fieldSchema = yup.string().nullable()
          break

        default:
          fieldSchema = yup.string().nullable()
      }

      /**
       * 2) Apply generic rules (required, min, max, email…)
       * These rules come directly from the JSON field definition.
       */
      fieldSchema = applyRulesToYup(fieldSchema, field.rules, t)

      /**
       * 3) Date‑specific logic
       *
       * - Converts Vuetify Date objects into YYYY-MM-DD strings
       * - Converts empty values into null (so Yup can validate required)
       * - Validates the date format and ensures the date is real
       */
      if (field.type === "date") {
        fieldSchema = fieldSchema
          .default("") // Ensures undefined becomes an empty string
          .transform(value => {
            // Vuetify returns a JS Date object → convert to YYYY-MM-DD
            if (value instanceof Date) {
              const y = value.getFullYear()
              const m = String(value.getMonth() + 1).padStart(2, "0")
              const d = String(value.getDate()).padStart(2, "0")
              return `${y}-${m}-${d}`
            }

            // Empty input → treat as null (works with nullable + required)
            if (value === undefined) return ""
            if (value === "") return null

            return value
          })
          .test("valid-date", t("form.error.date-wrong"), value => {
            // If empty → let required() handle it
            if (!value) return true

            // Must match YYYY-MM-DD
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

            // Validate actual calendar date
            const [y, m, d] = value.split("-").map(Number)
            const date = new Date(y, m - 1, d)

            return (
              date.getFullYear() === y &&
              date.getMonth() === m - 1 &&
              date.getDate() === d
            )
          })
      }

      /**
       * 4) Add the field schema to the final Yup shape
       */
      shape[field.name] = fieldSchema
    })
  })

  /**
   * Return the final Yup object schema
   */
  return yup.object().shape(shape)
}
