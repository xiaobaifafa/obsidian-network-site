<script setup lang="ts">
const { data: siteConfig } = usePublicSiteConfig()
const { locale, theme } = useSitePreferences()
const organizationSchema = computed(() => JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Organization',
  name: siteConfig.value?.site.name || '黑曜网络',
  ...(siteConfig.value?.site.url ? { url: siteConfig.value.site.url, logo: `${siteConfig.value.site.url.replace(/\/$/, '')}/brand-icon.png` } : {}),
  description: siteConfig.value?.site.description || '专注优质跨境网络体验。',
}))
useHead(() => ({
  htmlAttrs: { lang: locale.value === 'zh' ? 'zh-CN' : 'en', 'data-theme': theme.value },
  meta: [{ name: 'color-scheme', content: theme.value === 'system' ? 'light dark' : theme.value }, { name: 'theme-color', content: theme.value === 'dark' ? '#17151c' : '#f8f7fa' }],
  script: [{ type: 'application/ld+json', innerHTML: organizationSchema.value }]
}))
</script>
<template><div><a class="skip-link" href="#main-content">{{ locale === 'zh' ? '跳转到主要内容' : 'Skip to content' }}</a><SiteHeader/><main id="main-content"><NuxtPage/></main><SiteFooter/></div></template>
