// componentMap.ts
import {
  VTextField,
  VTextarea,
  VSelect,
  VAutocomplete,
  VSwitch,
  VCheckbox,
  VRadioGroup,
  VRadio,
  VFileInput,
  VDatePicker,
  VSlider,
  VRangeSlider,
  VCombobox,
  VTreeview
} from 'vuetify/components'

export const componentMap: Record<string, any> = {
  text: VTextField,
  email: VTextField,
  password: VTextField,
  textarea: VTextarea,

  select: VSelect,
  autocomplete: VAutocomplete,
  combobox: VCombobox,

  switch: VSwitch,
  checkbox: VCheckbox,

  radio: VRadioGroup, // VRadio sera rendu via slots/options

  file: VFileInput,

  date: VDatePicker,
  daterange: VDatePicker,

  slider: VSlider,
  rangeslider: VRangeSlider,

  tree: VTreeview
}
