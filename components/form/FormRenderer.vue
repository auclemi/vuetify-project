<script setup lang="ts">
import { Form, Field } from 'vee-validate'
import { useFormRendererLogic } from './formRenderer.script'

const props = defineProps({
  schema: Object,
  modelValue: Object,
  initialValues: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue', 'form-submit', 'reset', 'field-event'])

// const logic = useFormRendererLogic(props, emit)
// const { SyncValues } = logic
const {
  t,
  SyncValues,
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
} = useFormRendererLogic(props, emit)

// Object.assign(globalThis, logic) // optionnel si tu veux éviter 50 destructurations
</script>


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
        v-if="showGlobalErrors && Object.keys(errors).length"
        type="error"
        variant="tonal"
        border="start"
        class="mb-4"
      >
        <p class="mb-2">{{$t('form.error.has-errors')}} :</p>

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
          @click="resetAlert"
          v-if="submitLabel"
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
