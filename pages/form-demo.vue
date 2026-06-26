<template>
  <v-container
    max-width="800"
    class="py-3 container-left"
  >
    <h1 class="mb-6">{{ schema.title || 'Formulaire' }}</h1>

    <ClientOnly>
      <template v-if="schemaReady">
        <FormRenderer
          :schema="schema"
          :initial-values="initialValues"
          v-model="formData"
          @submit="onSubmit"
          @reset="onReset"
          @field-event="onFieldEvent"
        />
      </template>

      <template v-else>
        <div>Chargement…</div>
      </template>
    </ClientOnly>
  </v-container>

  <pre>{{ formData }}</pre>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import FormRenderer from '@/components/form/FormRenderer.vue'
import type { FormSchema } from '~/components/form/form-schema'

const schema = ref<FormSchema>({
  title: 'Chargement…',
  sections: [],
})

const schemaReady = ref(false)   // ← clé de la stabilité

const formData = ref<any>({})

const initialValues = {
  multipleField: ['aaaaa', 'bbbb'],
  firstName: 'Michel',
  email: 'michel@example.com',
  // contactTime: 'afternoon',
  // contactMethod: 'email',
}

onMounted(async () => {
  try {
    const res = await fetch('/api/forms/form-demo')
    schema.value = await res.json()
  } catch (e) {
    console.warn('Impossible de charger le schéma dynamique, fallback.')
    const fallback = await import('@/server/data/forms/form-demo.json')
    schema.value = fallback.default
  }

  schemaReady.value = true   // ← FormRenderer ne se monte qu’ici
})

function onSubmit(values: any) {
  console.log('Formulaire soumis :', values)
}

function onReset() {
  console.log('Form reset !')
}

function onFieldEvent({ type, name, value }) {
  // console.log('[FIELD EVENT]', type, name, value)
}
</script>
