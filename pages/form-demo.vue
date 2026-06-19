<template>
  <v-container max-width="800" class="py-3 container-left">
    <h1 class="mb-6">{{ schema.title || 'Formulaire' }}</h1>

    <FormRenderer
      :schema="schema"
      @submit="onSubmit"
      @reset="onReset"
      v-model="formData"
      @field-event="onFieldEvent"
      :initial-values="initialValues"
    />
  </v-container>
  <pre>{{ formData }}</pre>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import FormRenderer from '@/components/form/FormRenderer.vue'
import type { FormSchema } from '@/types/form-schema'

const schema = ref<FormSchema>({
  title: 'Chargement…',
  sections: []
})
const formData = ref<any>({})

  const initialValues = {
  email: 'michel@example.com',
  contactTime: 'afternoon',
  contactMethod: 'email',
  // availability: '2026-06-23T22:00:00.000Z'
}
const formValues = ref(null)
onMounted(async () => {
  try {
    const res = await fetch('/api/forms/form-demo')
    schema.value = await res.json()
    
  } catch (e) {
    console.warn('Impossible de charger le schéma dynamique, fallback.')
    const fallback = await import('@/server/data/forms/form-demo.json')
    schema.value = fallback.default
  }
})

function onSubmit(values: any) {
  console.log('Formulaire soumis :', values)
}

function onReset() {
  console.log('Form reset !')
}

function onFieldEvent({ type, name, value }) {
  console.log('[FIELD EVENT]', type, name, value)
}


</script>
