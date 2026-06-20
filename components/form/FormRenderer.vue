<template>
  <v-container>
    <Form
      :validation-schema="validationSchema"
      @submit="onSubmit"
      v-slot="{ values, resetForm }"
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
                :label="field.label"
                :model-value="f.value"
                @update:model-value="value => onFieldInput(field.name, value, f)"
                :error-messages="errorMessage"
                :class="getFieldSizeClass(field.size)"
              >
                <v-radio
                  v-for="opt in field.options"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </v-radio-group>

              <!-- FILE -->
              <v-file-input
                v-else-if="field.type === 'file'"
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

      <v-row class="align-center justify-center py-3">
        <v-btn
          type="submit"
          v-if="submitLabel"
          color="primary"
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
  import { computed, defineComponent, ref, reactive, watch, onMounted } from 'vue'
  import { buildYupSchema } from './formValidations'
  import { useI18n } from 'vue-i18n'

  const { t } = useI18n()

  const props = defineProps({
    schema: Object,
    modelValue: Object,
    initialValues: {
      type: Object,
      default: () => ({}),
    },
  })

  const emit = defineEmits(['update:modelValue', 'submit', 'reset', 'field-event'])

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

  function onSubmit(values) {
    emit('submit', values)
  }

  function onReset(resetForm) {
    resetForm({
      values: props.initialValues || {},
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

  /* ---------------- INIT DATE DISPLAY ---------------- */

  onMounted(() => {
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
  })
</script>
