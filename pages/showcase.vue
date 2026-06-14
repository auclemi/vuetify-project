<template>
  <v-container class="py-10" max-width="800">
    <h1 class="text-h4 mb-6">Showcase Form</h1>

    <v-form v-model="valid" @submit.prevent="submit">
      <!-- Text fields -->
      <v-text-field
        v-model="form.name"
        label="Nom"
        prepend-icon="mdi-account"
        :rules="[rules.required]"
      />

      <v-text-field
        v-model="form.email"
        label="Email"
        prepend-icon="mdi-email"
        type="email"
        :rules="[rules.required, rules.email]"
      />

      <!-- Select -->
      <v-select
        v-model="form.service"
        :items="services"
        label="Service souhaité"
        prepend-icon="mdi-briefcase"
      />

      <!-- Autocomplete -->
      <v-autocomplete
        v-model="form.tech"
        :items="techs"
        label="Technologie préférée"
        prepend-icon="mdi-code-tags"
      />

      <!-- Checkbox -->
      <v-checkbox
        v-model="form.accept"
        label="J'accepte les conditions"
        :rules="[rules.required]"
      />

      <!-- Radios -->
      <v-radio-group v-model="form.level" label="Niveau">
        <v-radio label="Débutant" value="beginner" />
        <v-radio label="Intermédiaire" value="intermediate" />
        <v-radio label="Expert" value="expert" />
      </v-radio-group>

      <!-- Switch -->
      <v-switch
        v-model="form.newsletter"
        label="Recevoir la newsletter"
      />

      <!-- Slider -->
      <v-slider
        v-model="form.budget"
        label="Budget (€/mois)"
        :min="100"
        :max="5000"
        step="100"
      />

      <!-- Date picker -->
      <v-date-input
        v-model="form.date"
        label="Date souhaitée"
        class="mt-4"
        max-width="368"
      />

      <!-- File input -->
      <v-file-input
        v-model="form.file"
        label="Fichier"
        prepend-icon="mdi-paperclip"
      />

      <!-- Textarea -->
      <v-textarea
        v-model="form.message"
        label="Message"
        auto-grow
        rows="3"
      />

      <!-- Submit -->
      <v-btn
        type="submit"
        color="primary"
        class="mt-6"
        size="large"
        block
      >
        Envoyer
      </v-btn>
    </v-form>

    <pre class="mt-10">{{ form }}</pre>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'

const valid = ref(false)

const form = ref({
  name: '',
  email: '',
  service: null,
  tech: null,
  accept: false,
  level: null,
  newsletter: false,
  budget: 1000,
  date: null,
  file: null,
  message: ''
})

const services = ['Site vitrine', 'E-commerce', 'Refonte', 'SEO']
const techs = ['Vue', 'Nuxt', 'Astro', 'React', 'Svelte']

const rules = {
  required: v => !!v || 'Champ requis',
  email: v => /.+@.+\..+/.test(v) || 'Email invalide'
}

const submit = () => {
  console.log('Formulaire envoyé :', form.value)
  alert('Formulaire envoyé !')
}
</script>
