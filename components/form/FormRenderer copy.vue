<script setup lang="ts">
import { computed, reactive, type Component } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { componentMap, type FieldType, type FieldSchema, type SectionSchema, type FormSchema } from '@/types/form-schema'

const props = defineProps<{ schema: FormSchema }>()

const emit = defineEmits<{
  (e: 'submit', values: Record<string, any>): void
  (e: 'reset'): void
  (e: 'change', payload: any): void
}>()

// -----------------------------
// Initial values
// -----------------------------
const initialValues = computed(() => {
  const v: Record<string, any> = {}
  for (const section of props.schema.sections) {
    for (const field of section.fields) {
      v[field.name] = field.initialValue ?? null
    }
  }
  return v
})

// -----------------------------
// Validation schema
// -----------------------------
const validationSchema = computed(() => {
  const shape: Record<string, yup.AnySchema> = {}

  for (const section of props.schema.sections) {
    for (const field of section.fields) {

      // 1. Base rule selon le type
      let rule: yup.AnySchema

      switch (field.type) {
        case 'text':
        case 'textarea':
          rule = yup.string().nullable()
          break

        case 'email':
          rule = yup.string().email('Adresse email invalide').nullable()
          break

        case 'select':
          rule = field.props?.multiple
            ? yup.array().nullable()
            : yup.mixed().nullable()
          break

        default:
          rule = yup.mixed().nullable()
      }

      // 2. Required basé sur rules[]
      if (field.rules?.includes('required')) {
        rule = rule.required('Ce champ est requis')
      }

      shape[field.name] = rule
    }
  }

  return toTypedSchema(yup.object().shape(shape))
})



// -----------------------------
// VeeValidate
// -----------------------------
const {
  handleSubmit,
  values,
  errors,
  submitCount,
  resetForm,
  setFieldValue,
} = useForm<Record<string, any>>({
  validationSchema,
  initialValues,
  validateOnMount: false,
})


// -----------------------------
// touched
// -----------------------------
const touched = reactive<Record<string, boolean>>({})

function onBlur(field: FieldSchema) {
  touched[field.name] = true
}

// -----------------------------
// Normalize
// -----------------------------
function normalizeValue(field: FieldSchema, value: any) {
  if (value === null || value === undefined) {
    if (['text', 'email', 'textarea'].includes(field.type)) return ''
    if (field.type === 'select' && field.props?.multiple) return []
  }
  return value
}

// -----------------------------
// Props cleanup
// -----------------------------
function sanitizeProps(field: FieldSchema) {
  const p = { ...(field.props || {}) }
  delete p.rules
  delete p.required
  return p
}

function mapSizeToDensity(size?: string) {
  switch (size) {
    case 'x-small':
    case 'small':
      return 'compact'
    case 'large':
    case 'x-large':
      return 'comfortable'
    default:
      return 'default'
  }
}

// -----------------------------
// Visible fields
// -----------------------------
function visibleFields(fields: FieldSchema[]) {
  return fields.filter(f => !f.hidden)
}

// -----------------------------
// Change handler
// -----------------------------
function onFieldChange(field, value) {
  values[field.name] = value ?? null
  touched[field.name] = true
  emit('change', field, value)
}


// -----------------------------
// Submit / Reset
// -----------------------------
const onSubmit = handleSubmit(formValues => {
  emit('submit', formValues)
})

function onReset() {
  resetForm()
  Object.keys(touched).forEach(k => (touched[k] = false))
  emit('reset')
}
</script>

<template>
  <form novalidate @submit.prevent="handleSubmit(values => emit('submit', values))">

    <div class="d-flex flex-column gap-10">

      <div
        v-for="section in schema.sections"
        :key="section.id"
        class="mb-8"
      >
        <h2 v-if="section.label" class="text-h6 mb-4">
          {{ section.label }}
        </h2>

        <div class="d-flex flex-column gap-4">
        <!-- <v-row>
            <v-col 
            v-for="field in visibleFields(section.fields)"
              :key="field.name"
              :cols="field.columns?.default ?? 12"
            > -->
              <!-- <component v-for="field in visibleFields(section.fields)" :key="field.name"
                :is="componentMap[field.type as FieldType] ?? 'div'"
                :model-value="normalizeValue(field, values[field.name])"
                @update:model-value="onFieldChange(field, $event)" 
                v-bind="sanitizeProps(field)" 
                :label="field.label"
                :error-messages="(touched[field.name] || submitCount > 0) ? errors[field.name] : []"
                @blur="onBlur(field)">
                <template v-if="field.type === 'radio'" #default>
                  <VRadio v-for="opt in field.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                </template>
              </component> -->
              <!-- <component -->
      <!-- :is="componentMap[field.type as FieldType]"
      v-bind="sanitizeProps(field)"
      :density="field.size ?? 'default'"
      v-model="values[field.name]"
      :label="field.label"
      :error-messages="errors[field.name]"
      @update:model-value="onFieldChange(field, $event)"
    /> -->
            <!-- </v-col>
          </v-row> -->
          <v-row>
        <v-col
          v-for="field in section.fields"
          :key="field.name"
          :cols="field.columns?.default ?? 12"
        >
          <component
            :is="componentMap[field.type as FieldType]"
            v-bind="field.props"
            :density="mapSizeToDensity(field.size)"
            v-model="values[field.name]"
            :label="field.label"
            :error-messages="touched[field.name] ? errors[field.name] : []"
            @blur="touched[field.name] = true"
            @update:model-value="onFieldChange(field, $event)"
          />

          
        </v-col>
      </v-row>
        </div>
      </div>

      <div class="d-flex justify-end gap-3 mt-6">
        <VBtn color="grey" variant="tonal" type="reset" @click="onReset">
          Reset
        </VBtn>
        <VBtn color="primary" type="submit">
          Submit
        </VBtn>
      </div>
    </div>
  </form>
</template>
