import type { Ref } from 'vue'
export function usePageSeo(title: string | Ref<string>, description: string | Ref<string>, path: string | Ref<string> = '/') {
  const runtime = useRuntimeConfig()
  const { data: siteConfig } = usePublicSiteConfig()
  const { locale } = useSitePreferences()
  const titleValue = computed(() => unref(title))
  const descriptionValue = computed(() => unref(description))
  const pathValue = computed(() => unref(path))
  const brand = computed(() => siteConfig.value?.site.name || '黑曜网络')
  const baseUrl = computed(() => String(siteConfig.value?.site.url || runtime.public.siteUrl || '').replace(/\/$/, ''))
  const canonical = computed(() => `${baseUrl.value}${pathValue.value}`)
  const chinesePath = computed(() => pathValue.value.replace(/^\/en(?=\/|$)/, '') || '/')
  const englishPath = computed(() => pathValue.value.startsWith('/en/') || pathValue.value === '/en'
    ? pathValue.value
    : pathValue.value === '/' ? '/en' : `/en${pathValue.value}`)
  const languageAlternates = computed(() => [
    { rel: 'alternate', hreflang: 'zh-CN', href: `${baseUrl.value}${chinesePath.value}` },
    { rel: 'alternate', hreflang: 'en', href: `${baseUrl.value}${englishPath.value}` },
    { rel: 'alternate', hreflang: 'x-default', href: `${baseUrl.value}${chinesePath.value}` }
  ])
  useSeoMeta({
    title: () => locale.value === 'zh' ? `${titleValue.value}｜${brand.value}` : `${titleValue.value} | ${brand.value}`,
    description: () => descriptionValue.value,
    ogTitle: () => locale.value === 'zh' ? `${titleValue.value}｜${brand.value}` : `${titleValue.value} | ${brand.value}`,
    ogDescription: () => descriptionValue.value,
    ogType: 'website',
    ogUrl: () => canonical.value,
    ogSiteName: () => brand.value,
    ogLocale: () => locale.value === 'zh' ? 'zh_CN' : 'en_US',
    ogImage: () => siteConfig.value?.site.url ? `${siteConfig.value.site.url.replace(/\/$/, '')}/brand-icon.png` : undefined,
    ogImageAlt: () => `${brand.value} brand mark`,
    twitterCard: 'summary_large_image',
    robots: 'index,follow'
  })
  const webPageSchema = computed(() => JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: titleValue.value,
    description: descriptionValue.value,
    url: canonical.value,
    inLanguage: locale.value === 'zh' ? 'zh-CN' : 'en',
    isPartOf: { '@id': `${baseUrl.value}/#website` },
    publisher: { '@id': `${baseUrl.value}/#organization` },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: locale.value === 'zh' ? '首页' : 'Home',
          item: `${baseUrl.value}${locale.value === 'zh' ? '/' : '/en'}`
        },
        ...(pathValue.value === '/' || pathValue.value === '/en' ? [] : [{
          '@type': 'ListItem',
          position: 2,
          name: titleValue.value,
          item: canonical.value
        }])
      ]
    }
  }))
  useHead(() => ({
    link: [{ rel: 'canonical', href: canonical.value }, ...languageAlternates.value],
    script: [{ type: 'application/ld+json', innerHTML: webPageSchema.value }]
  }))
}
