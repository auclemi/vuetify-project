<template>
  <v-container>
    <Form
      :validation-schema="validationSchema"
      @submit="onSubmitHandler"
      v-slot="{ errors, values, submitCount, resetForm }"
      :initial-values="props.initialValues"
    >
      <SyncValues
        :values="values"
        :last-updated="lastUpdated"
        @update="emit('update:modelValue', $event)"
      />
      <div
        v-for="section in schema.sections"
        :key="section.id"
      >
        <h2 v-if="section.label">{{ $t(section.label) }}</h2>

        <v-row>
          <v-col
            v-for="field in section.fields"
            :key="field.name"
            v-bind="getFieldColumnProps(field.columns)"
          >
            <Field
              :name="field.name"
              v-slot="{ field: f, errorMessage }"
            >
              <!-- TEXT / EMAIL -->
              <v-text-field
                :id="`field-${field.name}`"
                v-if="field.type === 'text' || field.type === 'email'"
                :label="field.label"
                :model-value="f.value"
                @update:model-value="value => onFieldInput(field.name, value, f)"
                @blur="onFieldBlur(field.name, f)"
                :error-messages="errorMessage"
                :class="getFieldSizeClass(field.size)"
              />

              <!-- TEXTAREA -->
              <v-textarea
                :id="`field-${field.name}`"
                v-else-if="field.type === 'textarea'"
                :label="field.label"
                :model-value="f.value"
                @update:model-value="value => onFieldInput(field.name, value, f)"
                @blur="onFieldBlur(field.name, f)"
                :error-messages="errorMessage"
                :class="getFieldSizeClass(field.size)"
              />

              <!-- SELECT -->
              <v-select
                v-else-if="field.type === 'select'"
                :id="`field-${field.name}`"
                :label="field.label"
                :items="field.options"
                item-title="label"
                item-value="value"
                :model-value="f.value"
                @update:model-value="value => onFieldInput(field.name, value, f)"
                :error-messages="errorMessage"
                :class="getFieldSizeClass(field.size)"
              />

              <!-- RADIO -->
              <v-radio-group
                v-else-if="field.type === 'radio'"
                :id="`field-${field.name}`"
                :label="field.label"
                :model-value="f.value"
                @update:model-value="value => onFieldInput(field.name, value, f)"
                :error-messages="errorMessage"
                :class="getFieldSizeClass(field.size)"
              >
                <v-radio
                  v-for="opt in field.options"
                  :id="`field-${field.name}`"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </v-radio-group>

              <!-- FILE -->
              <v-file-input
                v-else-if="field.type === 'file'"
                :id="`field-${field.name}`"
                :label="field.label"
                :model-value="f.value"
                @update:model-value="value => onFieldInput(field.name, value, f)"
                @blur="onFieldBlur(field.name, f)"
                :error-messages="errorMessage"
                :class="getFieldSizeClass(field.size)"
              />

              <!-- DATE-TEXT (simple : affichage dd/mm/yyyy, stockage yyyy-mm-dd) -->
              <div
                v-else-if="field.type === 'date'"
                class="date-field"
              >
                <v-text-field
                  v-bind="field.props"
                  :label="field.label"
                  :model-value="displayDates[field.name] ?? fromISO(f.value)"
                  @update:model-value="
                    value => {
                      const formatted = autoFormatDate(value)
                      displayDates[field.name] = formatted
                      const iso = toISO(formatted)
                      onFieldInput(field.name, iso, f)
                    }
                  "
                  @blur="onFieldBlur(field.name, f)"
                  :error-messages="errorMessage"
                  :class="getFieldSizeClass(field.size)"
                  placeholder="JJMMAAAA"
                  :id="`date-input-${field.name}`"
                >
                  <template #append-inner>
                    <v-icon
                      class="mr-2"
                      @click.stop="openMenu(field.name)"
                      style="cursor: pointer"
                    >
                      mdi-calendar
                    </v-icon>
                  </template>
                </v-text-field>

                <v-menu
                  v-model="menus[field.name]"
                  :activator="`#date-input-${field.name}`"
                  :close-on-content-click="false"
                >
                  <v-date-picker
                    v-model="pickers[field.name]"
                    @update:model-value="date => onPick(field, f, date)"
                  />
                </v-menu>
              </div>

              <!-- FALLBACK -->
              <div v-else>Unsupported field type: {{ field.type }}</div>
            </Field>
          </v-col>
        </v-row>
      </div>

      <!-- Error panel (global) -->
      <v-alert
       :key="alertKey"
        v-if="submitCount > 0 && Object.keys(errors).length"
        type="error"
        variant="tonal"
        border="start"
        class="mb-4"
      >
        <p class="mb-2">Le formulaire contient des erreurs :</p>

        <ul>
          <li
            v-for="[name, message] in Object.entries(errors)"
            :key="name"
          >
            <a
              role="button"
              tabindex="0"
              href="javascript:void(0)"
              class="text-error"
              @click="focusField(name)"
              @keydown.enter="focusField(name)"
              :aria-label="getLabelName(name) + 'Click to edit'"
            >
              <!-- {{ getLabelName(name) }} : {{ message }} -->
              {{ getLabelName(name) }}
              <v-icon size="large">mdi-pencil-box</v-icon>
            </a>
          </li>
        </ul>
      </v-alert>

      <!-- SUBMIT RESET buttons -->
      <v-row class="align-center justify-center py-3">
        <v-btn
          type="submit"
          v-if="submitLabel"
           @click="onClickSubmit"
        >
          {{ submitLabel }}
        </v-btn>
        <v-btn
          @click="onReset(resetForm)"
          v-if="resetLabel"
        >
          {{ resetLabel }}
        </v-btn>
      </v-row>
    </Form>
  </v-container>
</template>

<script setup>
  import { Form, Field } from 'vee-validate'
  import { computed, defineComponent, ref, reactive, watch, onMounted, nextTick } from 'vue'
  import { buildYupSchema } from './formValidations'
  import { useI18n } from 'vue-i18n'
  // import { useForm } from 'vee-validate'

  const { t } = useI18n()

  const props = defineProps({
    schema: Object,
    modelValue: Object,
    initialValues: {
      type: Object,
      default: () => ({}),
    },
  })
  // const invalidFields = computed(() => {
  //   if (submitCount.value === 0) return []

  //   return Object.entries(errors.value).map(([name, message]) => ({
  //     name,
  //     message,
  //   }))
  // })

  // const { handleSubmit, errors, isValid, submitCount } = useForm({
  //   // validationSchema: tonSchemaIci
  // })

  const invalidFields = computed(() => {
    return Object.keys(errors.value || {})
  })

  const emit = defineEmits(['update:modelValue', 'form-submit', 'reset', 'field-event'])


  const lastUpdated = ref({ field: null, value: null })

  const submitLabel = computed(() => {
    if (!props.schema.sections.length) return null
    return props.schema.submitLabel || t('form.submit')
  })

  const resetLabel = computed(() => {
    if (!props.schema.sections.length) return null
    return props.schema.resetLabel || t('form.reset')
  })

  const validationSchema = computed(() => buildYupSchema(props.schema, t))
  const showGlobalErrors = ref(false)
  const alertKey = ref(0)

  onMounted(async () => {
    /* ---------------- INIT DATE DISPLAY ---------------- */
    for (const section of props.schema.sections) {
      for (const field of section.fields) {
        if (field.type === 'date') {
          const initial = props.initialValues[field.name]
          if (initial) {
            displayDates[field.name] = fromISO(initial)
          }
        }
      }
    }
    /*---------------- FOCUS FIRST FIELD -------------------*/
    await nextTick()
    await nextTick()

    // 2) Vuetify internal render
    await new Promise(r => setTimeout(r, 0))

    // 3) Vuetify input replacement
    await new Promise(r => requestAnimationFrame(r))

    const firstSection = props.schema.sections[0]
    const firstField = firstSection?.fields[0]
    if (!firstField) return

    const input = document.getElementById(`field-${firstField.name}`) || document.querySelector(`#field-${firstField.name} input`)

    if (!input) return
    input.focus()
  })

  function onSubmitHandler(values) {
    showGlobalErrors.value = false
    emit('form-submit', values)
  }

  function focusField(name) {
    const el = document.getElementById(`field-${name}`)
    if (!el) return

    // Scroll vers le champ
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })

    // Focus
    el.focus()

    // Highlight (ajout + suppression après 1s)
    el.classList.add('highlight-field')
    setTimeout(() => {
      el.classList.remove('highlight-field')
    }, 1000)
  }

  function onReset(resetForm) {
    resetForm({
      values: props.initialValues || {},
      submitCount: 0,
    })

    // On reset aussi l'affichage local des dates
    for (const key in displayDates) {
      displayDates[key] = ''
    }

    // Optionnel : reset des pickers et menus
    for (const key in pickers) {
      pickers[key] = null
    }
    for (const key in menus) {
      menus[key] = false
    }

    emit('reset')
  }
  function onClickSubmit() {
    showGlobalErrors.value = false
    alertKey.value++
  }

  function getFieldColumnProps(columns) {
    if (!columns) return { cols: 12 }
    const props = {}
    if (columns.default) props.cols = columns.default
    if (columns.sm) props.sm = columns.sm
    if (columns.md) props.md = columns.md
    if (columns.lg) props.lg = columns.lg
    if (columns.xl) props.xl = columns.xl
    return props
  }

  function getFieldSizeClass(size) {
    return size ? `field-${size}` : ''
  }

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

  function onFieldInput(name, value, f) {
    if (f.onChange) f.onChange(value)
    else if (f.onInput) f.onInput(value)

    emit('field-event', {
      type: 'change',
      name,
      value,
    })
  }

  function onFieldBlur(name, f) {
    f.onBlur()
    emit('field-event', {
      type: 'blur',
      name,
      value: f.value,
    })
  }

  function getLabelName(name) {
    for (const section of props.schema.sections) {
      for (const field of section.fields) {
        if (field.name === name) {
          // 1) Label direct
          if (field.label) return field.label

          // 2) Label dans props
          if (field.props?.label) return field.props.label

          // 3) Fallback
          return name
        }
      }
    }

    // Si le champ n'existe pas dans le schéma
    return name
  }

  /* ---------------- DATE HELPERS (SIMPLE) ---------------- */

  const menus = reactive({})
  const pickers = reactive({})
  const displayDates = reactive({})

  function openMenu(name) {
    menus[name] = true
  }

  function autoFormatDate(value) {
    if (!value) return ''
    const digits = value.replace(/\D/g, '').slice(0, 8)
    if (digits.length <= 2) return digits
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
  }

  function fromISO(value) {
    if (!value) return ''
    const [y, m, d] = value.split('-')
    return `${d}/${m}/${y}`
  }

  function toISO(displayValue) {
    if (!displayValue) return null
    const [d, m, y] = displayValue.split('/').map(Number)
    if (!d || !m || !y) return null
    return `${y}-${m.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`
  }

  function onPick(field, f, date) {
    pickers[field.name] = date

    const d = date.getDate().toString().padStart(2, '0')
    const m = (date.getMonth() + 1).toString().padStart(2, '0')
    const y = date.getFullYear()

    displayDates[field.name] = `${d}/${m}/${y}`

    const iso = `${y}-${m}-${d}`
    onFieldInput(field.name, iso, f)

    menus[field.name] = false
  }
</script>
