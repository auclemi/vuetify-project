<template>
  <Form :validation-schema="schema" @submit="onSubmit">
    <Field name="email" v-slot="{ field, errorMessage }">
      <v-text-field
        label="Email"
        :model-value="field.value"
        @update:model-value="field.onInput"
        @blur="field.handleBlur"
        :error-messages="errorMessage"
      />
    </Field>

    <v-btn type="submit">Envoyer</v-btn>
  </Form>
</template>

<script setup lang="ts">
import { Form, Field } from 'vee-validate'
import * as yup from 'yup'

const schema = yup.object({
  email: yup.string().email('Email invalide').required('Email obligatoire')
})

function onSubmit(values: any) {
  console.log('SUBMIT', values)
}
</script>
