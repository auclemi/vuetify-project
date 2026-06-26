export interface FieldCondition {
  field: string
  equals: any
}

export interface FieldOption {
  label: string
  value: any
}

export interface FieldDef {
  name: string
  type: string
  label?: string
  props?: Record<string, any>
  options?: FieldOption[]
  condition?: FieldCondition
  validation?: string
}

export interface SectionDef {
  id: string
  label?: string
  columns?: number
  fields: FieldDef[]
}

import {
  VTextField,
  VTextarea,
  VSelect,
  VRadioGroup,
  VCheckbox,
  VFileInput,
  VDatePicker,
  VSlider,
  VSwitch
} from 'vuetify/components'



export interface FieldSchema {
  multiple: boolean
  name: string
  type: string
  label?: string
  required?: boolean
  hidden?: boolean
  initialValue?: any
  size?: 'small' | 'medium' | 'large'
  columns?: {
    default?: number
    sm?: number
    md?: number
    lg?: number
    xl?: number
  }
  props?: Record<string, any>
  options?: Array<{ label: string; value: any }>
  condition?: { field: string; equals: any }
  validation?: string
  rules?: Array<string | Record<string, any>>
}

export interface SectionSchema {
  id: string
  label?: string
  columns?: number
  fields: FieldSchema[]
}

export interface FormSchema {
  title?: string
  sections: SectionSchema[]
}

export const componentMap: Record<string, any> = {
  text: 'v-text-field',
  email: 'v-text-field',
  textarea: 'v-textarea',
  select: 'v-select',
  radio: 'v-radio-group',
  daterange: 'v-text-field', // placeholder
  file: 'v-file-input',
  tree: 'v-treeview'
}