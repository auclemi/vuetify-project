<template>
  <v-container>
    <!--
      VeeValidate <Form> component:
      - Provides validation context
      - Exposes form values through the slot API
      - Handles submit and validation lifecycle
      We avoid useForm() in <script setup> because it breaks inside dynamic renderers.
    -->
    <Form
      :validation-schema="validationSchema"
      @submit="onSubmit"
      v-slot="{ values }"
    >
      <!-- Debug output to inspect live form state -->
      <!-- <pre>DEBUG VALUES: {{ values }}</pre> -->

      <!--
        SyncValues:
        - Renderless component
        - Watches VeeValidate's internal "values"
        - Emits updated values upward through v-model
        - Also injects "_lastUpdated" metadata
        - Prevents SSR hydration mismatch by emitting only on client
      -->
      <SyncValues
        :values="values"
        :last-updated="lastUpdated"
        @update="emit('update:modelValue', $event)"
      />

      <!-- Render each section of the dynamic schema -->
      <div v-for="section in schema.sections" :key="section.id">
        <h2>{{ section.label }}</h2>

        <v-row>
          <!-- Render each field inside the section -->
          <v-col
            v-for="field in section.fields"
            :key="field.name"
            v-bind="getFieldColumnProps(field.columns)"
          >
            <!--
              VeeValidate <Field>:
              - Provides field state (value, handlers)
              - Provides validation errors
              - Slot API allows integration with Vuetify components
            -->
            <Field :name="field.name" v-slot="{ field: f, errorMessage }">

              <!-- TEXT / EMAIL INPUTS -->
              <v-text-field
                v-if="field.type === 'text' || field.type === 'email'"
                :label="field.label"
                :model-value="f.value"
                @update:model-value="value => onFieldInput(field.name, value, f)"
                @blur="f.onBlur"
                :error-messages="errorMessage"
                :class="getFieldSizeClass(field.size)"
              />

              <!-- MULTILINE TEXTAREA -->
              <v-textarea
                v-else-if="field.type === 'textarea'"
                :label="field.label"
                :model-value="f.value"
                @update:model-value="value => onFieldInput(field.name, value, f)"
                @blur="f.onBlur"
                :error-messages="errorMessage"
                :class="getFieldSizeClass(field.size)"
              />

              <!-- SELECT DROPDOWN -->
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

              <!-- RADIO GROUP -->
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

              <!-- FILE INPUT -->
              <v-file-input
                v-else-if="field.type === 'file'"
                :label="field.label"
                :model-value="f.value"
                @update:model-value="value => onFieldInput(field.name, value, f)"
                @blur="f.onBlur"
                :error-messages="errorMessage"
                :class="getFieldSizeClass(field.size)"
              />
              <!-- DATE INPUT (Vuetify 3) -->
                <v-date-input
                  v-else-if="field.type === 'date'"
                  :label="field.label"
                  :model-value="f.value"
                  @update:model-value="value => onFieldInput(field.name, value, f)"
                  @blur="f.onBlur"
                  :error-messages="errorMessage"
                  :class="getFieldSizeClass(field.size)"
                  prepend-icon="mdi-calendar"
                  color="primary"
                />

              <!-- Unsupported field type fallback -->
              <div v-else>
                Unsupported field type: {{ field.type }}
              </div>

            </Field>
          </v-col>
        </v-row>
      </div>

      <!-- Submit button -->
      <v-btn type="submit">Envoyer</v-btn>
    </Form>
  </v-container>
</template>

<script setup>
import { Form, Field } from 'vee-validate'
import { computed, defineComponent, ref, watch } from 'vue'
import { buildYupSchema } from './formValidations'

/* -------------------------------------------------------
   PROPS & EMITS
   -------------------------------------------------------
   - schema: dynamic JSON schema describing the form
   - modelValue: parent v-model binding
   - update:modelValue: emitted when form values change
   - submit: emitted when the form is submitted
--------------------------------------------------------*/
const props = defineProps({
  schema: Object,
  modelValue: Object
})

const emit = defineEmits(['update:modelValue', 'submit'])

/* -------------------------------------------------------
   TRACK LAST UPDATED FIELD
   -------------------------------------------------------
   Stores:
   - the name of the last modified field
   - its new value
   Useful for autosave, analytics, conditional logic, etc.
--------------------------------------------------------*/
const lastUpdated = ref({ field: null, value: null })

function onFieldInput(name, value, f) {
  // Update VeeValidate internal state
  f.onInput(value)
  f.onBlur()

  // Track last updated field
  lastUpdated.value = { field: name, value }
}

/* -------------------------------------------------------
   VALIDATION SCHEMA (Yup)
   -------------------------------------------------------
   Dynamically generated from the JSON schema.
--------------------------------------------------------*/
const validationSchema = computed(() =>
  buildYupSchema(props.schema)
)

/* -------------------------------------------------------
   SUBMIT HANDLER
--------------------------------------------------------*/
function onSubmit(values) {
  emit('submit', values)
}

/* -------------------------------------------------------
   UI HELPERS
--------------------------------------------------------*/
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

/* -------------------------------------------------------
   SYNCVALUES COMPONENT
   -------------------------------------------------------
   - Renderless component (returns null)
   - Watches VeeValidate's "values"
   - Emits merged object:
       { ...values, _lastUpdated }
   - Prevents SSR hydration mismatch by emitting only on client
--------------------------------------------------------*/
const SyncValues = defineComponent({
  name: 'SyncValues',
  props: {
    values: { type: Object, required: true },
    lastUpdated: { type: Object, required: true }
  },
  emits: ['update'],
  setup(props, { emit }) {
    const isClient = typeof window !== 'undefined'

    watch(
      () => props.values,
      v => {
        // Avoid SSR mismatch: do not emit during server-side rendering
        if (!isClient) return

        emit('update', {
          ...v,
          _lastUpdated: props.lastUpdated
        })
      },
      { deep: true, immediate: true }
    )

    return () => null
  }
})
</script>
