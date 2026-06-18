<script setup>
const { locales, setLocale } = useI18n()
const localePath = useLocalePath()
import { useTheme } from 'vuetify'
const theme = useTheme()
function toggleTheme() {
  theme.global.name.value =
    theme.global.name.value === 'dark' ? 'light' : 'dark'
}
const menu = [
  { label: 'Accueil', to: '/' },
  { label: 'Form démo', to: '/form-demo' },
  { label: 'Contact Form', to: '/contact-form' },
  { label: 'Show case', to: '/showcase' }
]
</script>
<template>
  <v-app-bar app color="primary" dark>
    <v-toolbar-title>Vuetify Project</v-toolbar-title>
    <v-spacer></v-spacer>
    <!-- Items de menu -->
    <v-btn
      v-for="item in menu"
      :key="item.to"
      :to="localePath(item.to)"
      variant="text"
      class="mx-2"
    >
      {{ item.label }}
    </v-btn>
    <div v-for="locale in locales" :key="locale.code">
      <v-btn @click="setLocale(locale.code)" variant="outlined" rounded="xl">
        {{ locale.code.toUpperCase() }}
      </v-btn>
    </div>
    <v-btn icon="mdi-theme-light-dark" @click="toggleTheme" />
  </v-app-bar>
  
</template>


<style lang="scss" scoped>
// @import './header.scss';
</style>
