<script setup>
import { useRoute } from 'vue-router'

// Déclaration des props (équivalent Astro.props)
const props = defineProps({
  title: {
    type: String,
    default: "That's Me !"
  }
})

// Route active pour aria-current
const route = useRoute()
const isCurrent = (path) => (route.path === path ? "page" : undefined)
</script>
<template>
  <div class="d-flex flex-wrap gap-3 justify-center mt-6" id="footer" app color="primary">
    <div class="mr-2 " >
      Copyright © 2024 - {{ new Date().getFullYear() }} - <a href="https://thatsme.freeboxos.fr" target="_blank" rel="noopener">That's Me !</a>
    </div>
    <div class="ml-2">
      Déclaration d'accessibilité
    </div>
  </div>

</template>