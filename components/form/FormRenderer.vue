<template>
  <v-container>
    <Form
      v-if="normalizedInitialValues"
      :validation-schema="validationSchema"
      :initial-values="normalizedInitialValues"
      @submit="submit"
      v-slot="{ errors, values, submitCount, resetForm }"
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
              <!-- UNIVERSAL SINGLE + MULTIPLE -->
              <div v-if="field.type !== 'date'">
                <div
                  v-for="(item, index) in getRenderedItems(field, f)"
                  :key="index"
                  class="mb-2"
                >
                  <!-- RADIO -->
                  <div v-if="field.type === 'radio'">
                    <v-radio-group
                      :model-value="f.value[0]"
                      :label="field.label"
                      :error-messages="errorMessage"
                      @update:model-value="
                        value => {
                          onFieldInput(field.name, [value], f)
                        }
                      "
                    >
                      <v-radio
                        v-for="opt in field.options"
                        :key="opt.value"
                        :label="opt.label"
                        :value="opt.value"
                      />
                    </v-radio-group>
                  </div>

                  <!-- GENERIC FIELD -->
                  <div class="d-flex align-center gap-3 mb-2">
                    <component
                      :is="componentMap[field.type]"
                      :id="`field-${field.name}-${index}`"
                      :label="field.label"
                      :model-value="item"
                      :items="field.options"
                      item-title="label"
                      item-value="value"
                      v-bind="sanitizeProps(field.props, field.type)"
                      :error-messages="errorMessage"
                      :class="getFieldSizeClass(field.size)"
                      @update:model-value="value => handleFieldUpdate(field, f, index, value, onFieldInput)"
                      @blur="onFieldBlur(field.name, f)"
                    />

                    <!-- ADD BUTTON -->
                    <v-btn
                      v-if="field.multiple"
                      icon="mdi-plus"
                      size="small"
                      variant="tonal"
                      class="ml-2"
                       :aria-label="t('form.addField')"
                      @click="
                        () => {
                          const arr = Array.isArray(f.value) ? [...f.value] : []
                          arr.push(field.type === 'file' ? [] : '')
                          onFieldInput(field.name, arr, f)
                        }
                      "
                    ></v-btn>
                    <!-- DELETE BUTTON  -->
                    <v-btn
                      v-if="field.multiple"
                      icon="mdi-close"
                      size="small"
                      variant="text"
                      :aria-label="t('form.removeField')"
                      @click="
                        () => {
                          const arr = [...f.value]
                          arr.splice(index, 1)
                          onFieldInput(field.name, arr, f)
                        }
                      "
                    />
                  </div>
                </div>
              </div>

              <!-- DATE (inchangé) -->
              <div
                v-else-if="field.type === 'date'"
                class="date-field"
              >
                <!-- ton bloc date actuel ici, inchangé -->
              </div>
            </Field>

            <!-- FALLBACK -->
            <!-- <div v-else>Unsupported field type: {{ field.type }}</div> -->
          </v-col>
        </v-row>
      </div>

      <!-- Error panel (global) -->
      <v-alert
        :key="alertKey"
        v-if="showGlobalErrors && Object.keys(errors).length"
        type="error"
        variant="tonal"
        border="start"
        class="mb-4"
      >
        <p class="mb-2">{{ $t('form.error.has-errors') }} :</p>

        <ul>
          <li v-for="[name, message] in Object.entries(errors)">
            <a
              tabindex="0"
              href="javascript:void(0)"
              class="text-error"
              @click="focusField(name)"
              @keydown.enter="focusField(name)"
              :aria-label="`${getLabelName(name)} ${t('common.clickToEdit')}`"
            >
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
          color="primary"
          @click="resetAlert"
          v-if="submitLabel"
        >
          {{ submitLabel }}
        </v-btn>
        <v-btn
          @click="onReset(resetForm)"
          color="primary"
          variant="outlined"
          v-if="resetLabel"
        >
          {{ resetLabel }}
        </v-btn>
      </v-row>
    </Form>
  </v-container>
</template>

<script setup lang="ts">
  import { Field, Form } from 'vee-validate'
  import { computed, markRaw } from 'vue'
  import { useFormRendererLogic } from './FormRenderer.logic'

  /* ---------------- PROPS / EMITS ---------------- */
  const props = defineProps({
    schema: { type: Object, required: true },
    initialValues: { type: Object, required: true },
  })

  const emit = defineEmits(['form-submit', 'update:modelValue', 'field-event', 'reset', 'submit'])

  /* ---------------- LOGIQUE IMPORTÉE ---------------- */
  const {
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
  } = useFormRendererLogic(props, emit)

  function submit(values) {
  onSubmitHandler(values, props.schema)
}


  /* ---------------- SCHEMA : FIX RÉFÉRENCE ---------------- */
  const schema = markRaw(props.schema)

  /* ---------------- INITIAL VALUES ---------------- */
  const normalizedInitialValues = normalizeInitialValues(schema, props.initialValues)

  /* ---------------- COMPONENT MAP ---------------- */
  const componentMap = {
    text: 'v-text-field',
    email: 'v-text-field',
    textarea: 'v-textarea',
    select: 'v-select',
    radio: 'v-radio-group',
    file: 'v-file-input',
  }
  

</script>
