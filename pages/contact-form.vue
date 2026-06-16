<template>
  <h1>{{$t('contact.title')}}</h1>

  <!-- <v-container class="py-3" max-width="800"> -->
  <v-container max-width="800" class="container-left">
    <Form :validation-schema="validationSchema" @submit="onSubmit">
      <div v-for="section in schema.sections" :key="section.title">
        <h2>{{ section.title }}</h2>
        <v-row>
          <v-col v-for="fieldDef in section.fields" :key="fieldDef.name" v-bind="getFieldColumnProps(fieldDef.columns)">
            <Field :name="fieldDef.name" v-slot="{ field, errorMessage }">
              <component :is="componentMap[fieldDef.type]" :model-value="field.value"
                @update:model-value="field.onInput" @blur="field.onBlur" @change="field.onChange"
                v-bind="sanitizeProps(fieldDef.props)" :label="$t(fieldDef.label)" :error-messages="errorMessage"
                :class="getFieldSizeClass(fieldDef.size)" />
            </Field>


          </v-col>

        </v-row>

      </div>

      <v-divider></v-divider>
      <v-row class="align-center justify-center mt-9">
        <v-col cols="auto">
          <v-btn type="submit" color="primary" class="">
            Envoyer
          </v-btn>
        </v-col>
        <v-col cols="auto">
          <v-btn type="reset">Annuler</v-btn>
        </v-col>
      </v-row>
    </Form>
  </v-container>

</template>


<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Form, Field } from 'vee-validate'
import * as yup from 'yup'
import {
  VTextField,
  VSelect,
  VAutocomplete,
  VDatePicker,
  VFileInput,
  VTextarea
} from 'vuetify/components'
import defaultSchema from '@/server/data/forms/contact.json'

/* --------------------------------------
   Types
--------------------------------------- */
type FieldType = 'text' | 'email' | 'textarea'

interface FieldDef {
  type: FieldType | string
  name: string
  label: string
  rules?: string
  props?: Record<string, any>
  size?: string
  columns?: number | { default?: number; md?: number; lg?: number }
}

interface SectionDef {
  title: string
  fields: FieldDef[]
  columns?: number | { default?: number; md?: number; lg?: number }
}

interface FormSchema {
  sections: SectionDef[]
  conditions: any[]
}

/* --------------------------------------
   State
--------------------------------------- */
const schema = ref<FormSchema>(defaultSchema as FormSchema)

/* --------------------------------------
   Component map
--------------------------------------- */
const componentMap: Record<FieldType, any> = {
  text: VTextField,
  email: VTextField,
  textarea: VTextarea
}

/* --------------------------------------
   Sanitize props (évite duplicate attribute)
--------------------------------------- */
function sanitizeProps(props: Record<string, any> = {}) {
  const forbidden = ['name', 'type', 'label', 'modelValue', 'value', 'errorMessages']
  const clean: Record<string, any> = {}

  for (const key in props) {
    if (!forbidden.includes(key)) {
      clean[key] = props[key]
    }
  }

  return clean
}

/* --------------------------------------
   Rule handlers (simple, extensible)
--------------------------------------- */
const ruleHandlers: Record<string, (schema: any, param?: string) => any> = {
  required: (s) => s.required('Ce champ est obligatoire'),
  email: (s) => s.email('Email invalide'),
  min: (s, n) => s.min(Number(n), `Minimum ${n} caractères`),
  max: (s, n) => s.max(Number(n), `Maximum ${n} caractères`)
}

/* --------------------------------------
   Yup schema builder
--------------------------------------- */
function buildYupSchema(field: FieldDef) {
  let schema = yup.string()

  if (!field.rules) return schema

  const rules = field.rules.split('|')

  for (const rule of rules) {
    const [name, param] = rule.split(':')
    const handler = ruleHandlers[name]
    if (handler) {
      schema = handler(schema, param)
    }
  }

  return schema
}

/* --------------------------------------
   Validation schema
--------------------------------------- */
const validationSchema = computed(() => {
  const shape: Record<string, any> = {}

  for (const section of schema.value.sections) {
    for (const field of section.fields) {
      shape[field.name] = buildYupSchema(field)
    }
  }

  return yup.object().shape(shape)
})


function getFieldColumnProps(columns?: { default?: number; md?: number; lg?: number }) {
  if (!columns) return { cols: 12 }

  const props: Record<string, number> = {}

  if (columns.default) props.cols = columns.default
  if (columns.md) props.md = columns.md
  if (columns.lg) props.lg = columns.lg

  return props
}

function getFieldSizeClass(size?: string) {
  switch (size) {
    case 'small':
      return 'field-small'
    case 'medium':
      return 'field-medium'
    case 'large':
    default:
      return 'field-large'
  }
}
/* --------------------------------------
   Fetch dynamic schema
--------------------------------------- */
onMounted(async () => {
  try {
    const res = await fetch('/api/forms/contact')
    schema.value = await res.json()
    // console.log('Dynamic schema loaded:', schema.value)
  } catch {
    console.warn('Using fallback schema')
  }
})

/* --------------------------------------
   Submit handler
--------------------------------------- */
function onSubmit(values: any) {
  console.log('Form submitted:', values)
}

function getColumnProps(columns: any) {
  if (!columns) return { cols: 12 }

  const props: Record<string, number> = {}

  if (columns.default) props.cols = 12 / columns.default
  if (columns.md) props.md = 12 / columns.md
  if (columns.lg) props.lg = 12 / columns.lg

  return props
}



</script>

<style lang="css" scoped>
</style>
