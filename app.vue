<script setup lang="ts">
const { data: siteConfig } = usePublicSiteConfig()
const { locale, theme } = useSitePreferences()
const organizationSchema = computed(() => JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteConfig.value?.site.url || 'https://lxiaohei.com'}/#organization`,
      name: siteConfig.value?.site.name || '黑曜网络',
      alternateName: siteConfig.value?.site.brandName || 'OBSIDIAN NETWORK',
      url: siteConfig.value?.site.url || 'https://lxiaohei.com',
      logo: `${(siteConfig.value?.site.url || 'https://lxiaohei.com').replace(/\\/$/, '')}/brand-icon.png`,
      email: 'admin@lxiaohei.com',
      description: siteConfig.value?.site.description || '跨境网络服务与多地区线路资源。'
    },
    {
      '@type': 'WebSite',
      '@id': `${siteConfig.value?.site.url || 'https://lxiaohei.com'}/#website`,
      url: siteConfig.value?.site.url || 'https://lxiaohei.com',
      name: siteConfig.value?.site.name || '黑曜网络',
      publisher: { '@id': `${siteConfig.value?.site.url || 'https://lxiaohei.com'}/#organization` },
      inLanguage: ['zh-CN', 'en']
    }
  ]
}))
useHead(() => ({
  htmlAttrs: { lang: locale.value === 'zh' ? 'zh-CN' : 'en', 'data-theme': theme.value },
  meta: [{ name: 'color-scheme', content: theme.value === 'system' ? 'light dark' : theme.value }, { name: 'theme-color', content: theme.value === 'dark' ? '#17151c' : '#f8f7fa' }],
  script: [{ type: 'application/ld+json', innerHTML: organizationSchema.value }]
}))
</script>
<template><div><a class="skip-link" href="#main-content">{{ locale === 'zh' ? '跳转到主要内容' : 'Skip to content' }}</a><SiteHeader/><main id="main-content"><NuxtPage/></main><SiteFooter/></div></template>
