<script setup>
const { locales, setLocale } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <div>
    <button v-for="locale in locales" @click="setLocale(locale.code)">
      {{ locale.name }}
    </button>
    <h1>{{ $t('welcome') }}</h1>
    <h2>{{ $t('skatoules') }}</h2>
  </div>
  <NuxtLink :to="localePath('skata')">Go to skata</NuxtLink>
</template>

