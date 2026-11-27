<script setup lang="ts">
defineProps<{ title: string }>()
const { locale, localePath } = useSitePreferences()
</script>
<template><nav class="breadcrumbs wrap" :aria-label="locale === 'zh' ? '面包屑导航' : 'Breadcrumb'"><NuxtLink :to="localePath('/')">{{ locale === 'zh' ? '首页' : 'Home' }}</NuxtLink><span>/</span><span aria-current="page">{{ title }}</span></nav></template>
