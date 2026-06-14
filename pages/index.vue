<script setup>
const { locales, setLocale } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <h1>{{ $t('welcome') }}</h1>
</template>

