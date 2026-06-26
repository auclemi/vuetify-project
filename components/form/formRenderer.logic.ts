// FormRenderer.script.ts
import { ref, reactive, computed, watch, nextTick, onMounted, defineComponent } from 'vue'
import { buildYupSchema } from './formValidations'
import { useI18n } from 'vue-i18n'

export function useFormRendererLogic(props: any, emit: any) {
  const { t } = useI18n()

  /* ---------------- LABELS ---------------- */
  const submitLabel = computed(() => {
    if (!props.schema.sections.length) return null
    return props.schema.submitLabel || t('form.submit')
  })

  const resetLabel = computed(() => {
    if (!props.schema.sections.length) return null
    return props.schema.resetLabel || t('form.reset')
  })

  /* ---------------- VALIDATION ---------------- */
  const validationSchema = computed(() => buildYupSchema(props.schema, t))
  const showGlobalErrors = ref(false)
  const alertKey = ref(0)

  /* ---------------- DATE STATE ---------------- */
  const menus: Record<string, boolean> = reactive({})
  const pickers: Record<string, Date | null> = reactive({})
  const displayDates: Record<string, string> = reactive({})
  const lastUpdated = ref<{ field: string | null; value: any }>({ field: null, value: null })

  /* ---------------- DATE HELPERS ---------------- */
  function autoFormatDate(value: string): string {
    if (!value) return ''
    const digits = value.replace(/\D/g, '').slice(0, 8)
    if (digits.length <= 2) return digits
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
  }

  function fromISO(value: string): string {
    if (!value) return ''
    const [y, m, d] = value.split('-')
    return `${d}/${m}/${y}`
  }

  function toISO(displayValue: string): string | null {
    if (!displayValue) return null
    const [d, m, y] = displayValue.split('/').map(Number)
    if (!d || !m || !y) return null
    return `${y}-${m.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`
  }

  function openMenu(name: string): void {
    menus[name] = true
  }

  function onPick(field: any, f: any, date: Date): void {
    pickers[field.name] = date

    const d = date.getDate().toString().padStart(2, '0')
    const m = (date.getMonth() + 1).toString().padStart(2, '0')
    const y = date.getFullYear()

    displayDates[field.name] = `${d}/${m}/${y}`

    const iso = `${y}-${m}-${d}`
    onFieldInput(field.name, iso, f)

    menus[field.name] = false
  }

  /* ---------------- FIELD EVENTS ---------------- */
  function onFieldInput(name: string, value: any, f: any): void {
    if (f.onChange) f.onChange(value)
    else if (f.onInput) f.onInput(value)

    emit('field-event', { type: 'change', name, value })
  }

  function onFieldBlur(name: string, f: any): void {
    f.onBlur()
    emit('field-event', { type: 'blur', name, value: f.value })
  }

  /* ---------------- FIELD HELPERS ---------------- */
  function getFieldColumnProps(columns: any): Record<string, any> {
    if (!columns) return { cols: 12 }
    const props: Record<string, any> = {}
    if (columns.default) props.cols = columns.default
    if (columns.sm) props.sm = columns.sm
    if (columns.md) props.md = columns.md
    if (columns.lg) props.lg = columns.lg
    if (columns.xl) props.xl = columns.xl
    return props
  }

  function getFieldSizeClass(size: string): string {
    return size ? `field-${size}` : ''
  }

  function getLabelName(name: string): string {
    for (const section of props.schema.sections) {
      for (const field of section.fields) {
        if (field.name === name) {
          return field.label || field.props?.label || name
        }
      }
    }
    return name
  }

  /* ---------------- RESET ---------------- */
  function onReset(resetForm: any): void {
    resetForm({
      values: props.initialValues || {},
      submitCount: 0,
    })

    for (const key in displayDates) displayDates[key] = ''
    for (const key in pickers) pickers[key] = null
    for (const key in menus) menus[key] = false

    emit('reset')
  }

  function resetAlert(): void {
    showGlobalErrors.value = true
    alertKey.value++
  }

  /* ---------------- SUBMIT ---------------- */
  function onSubmitHandler(values: any, schemaJson): void {
    showGlobalErrors.value = false
    // emit('form-submit', values)
    const cleaned = normalizeOutput(values, schemaJson)
    emit('submit', cleaned)
  }

  /* ---------------- FOCUS ---------------- */
  function focusField(name: string): void {
    const el = document.getElementById(`field-${name}`)
    if (!el) return

    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.focus()

    el.classList.add('highlight-field')
    setTimeout(() => el.classList.remove('highlight-field'), 1000)
  }

  /* ---------------- SYNC VALUES ---------------- */
  const SyncValues = defineComponent({
    name: 'SyncValues',
    props: {
      values: { type: Object, required: true },
      lastUpdated: { type: Object, required: true },
    },
    emits: ['update'],
    setup(props, { emit }) {
      const isClient = typeof window !== 'undefined'

      watch(
        () => props.values,
        v => {
          if (!isClient) return
          emit('update', { ...v })
        },
        { deep: true, immediate: true }
      )

      return () => null
    },
  })

  /* ---------------- INIT ---------------- */
  onMounted(async () => {
    for (const section of props.schema.sections) {
      for (const field of section.fields) {
        if (field.type === 'date') {
          const initial = props.initialValues[field.name]
          if (initial) displayDates[field.name] = fromISO(initial)
        }
      }
    }

    await nextTick()
    await nextTick()
    await new Promise(r => setTimeout(r, 0))
    await new Promise(r => requestAnimationFrame(r))

    const firstSection = props.schema.sections[0]
    const firstField = firstSection?.fields[0]
    if (!firstField) return

    const input =
      document.getElementById(`field-${firstField.name}`) ||
      document.querySelector(`#field-${firstField.name} input`)

    if (input) input.focus()
  })
  /* ---------------- SANITIZE PROPS ---------------- */
  function sanitizeProps(props, type) {
    if (!props) return {}

    const p = { ...props }

    // props interdites selon le composant
    if (type !== 'select') {
      delete p.items
      delete p.itemTitle
      delete p.itemValue
    }

    if (type !== 'radio') {
      delete p.options
    }

    if (type !== 'file') {
      delete p.accept
    }

    return p
  }


  function normalizeInitialValues(schema, initialValues) {
    const values = {}

    schema.sections.forEach(section => {
      section.fields.forEach(field => {
        if (field.multiple) {
          values[field.name] = Array.isArray(initialValues) ? initialValues : ['']
        } else {
          values[field.name] = Array.isArray(initialValues) ? initialValues[0] ?? '' : initialValues ?? ''
        }

        // Si l'utilisateur a fourni une valeur initiale → on la garde
        if (initialValues && initialValues[field.name] !== undefined) {
          values[field.name] = initialValues[field.name]
          return
        }

        // Sinon on initialise selon le type
        if (field.type === 'file') {
          // VFileInput attend un array (même en single)
          values[field.name] = field.multiple ? [] : []
        } else {
          // Tous les autres champs → array avec une string vide
          values[field.name] = ['']
        }
      })
    })

    return values
  }

  function handleFieldUpdate(field, f, index, value, onFieldInput) {
    if (field.multiple) {
      const arr = Array.isArray(f.value) ? [...f.value] : []
      arr[index] = value
      onFieldInput(field.name, arr, f)
    } else {
      onFieldInput(field.name, value, f)
    }
  }

  function getRenderedItems(field, f) {
    if (field.multiple) {
      return Array.isArray(f.value) ? f.value : []
    }

    // single → on renvoie un tableau virtuel de 1 élément
    return [f.value]
  }

  function normalizeOutput(values, schemaJson) {
    const output = {}

    schemaJson.sections.forEach(section => {
      section.fields.forEach(field => {
        const raw = values[field.name]

        // MULTIPLE
        if (field.multiple) {
          if (!Array.isArray(raw)) {
            output[field.name] = []
            return
          }

          // remove empty values
          const cleaned = raw.filter(v => v !== '' && v !== null && v !== undefined)

          // only keep if not empty
          if (cleaned.length > 0) {
            output[field.name] = cleaned
          }

          return
        }

        // SINGLE
        if (Array.isArray(raw)) {
          // take first non-empty value
          const first = raw.find(v => v !== '' && v !== null && v !== undefined)
          if (first !== undefined) {
            output[field.name] = first
          }
        } else if (raw !== '' && raw !== null && raw !== undefined) {
          output[field.name] = raw
        }
      })
    })

    return output
  }

  return {
    t,
    submitLabel,
    resetLabel,
    validationSchema,
    showGlobalErrors,
    alertKey,
    lastUpdated,

    menus,
    pickers,
    displayDates,

    autoFormatDate,
    fromISO,
    toISO,
    openMenu,
    onPick,

    onFieldInput,
    onFieldBlur,
    getFieldColumnProps,
    getFieldSizeClass,
    getLabelName,

    onReset,
    resetAlert,
    onSubmitHandler,
    focusField,

    SyncValues,
    sanitizeProps,
    normalizeInitialValues,
    handleFieldUpdate,
    getRenderedItems
  }
}
